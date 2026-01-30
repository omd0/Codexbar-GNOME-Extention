/**
 * CLI Wrapper — spawns the `codexbar` binary and parses JSON output.
 *
 * Uses Gio.Subprocess for async process execution within GNOME Shell.
 */

import Gio from 'gi://Gio';
import GLib from 'gi://GLib';

/**
 * Locate the codexbar binary.
 * Checks the user-configured path first, then falls back to PATH lookup.
 *
 * @param {string} configuredPath - User-configured path from GSettings (may be empty)
 * @returns {string|null} Full path to codexbar binary, or null if not found
 */
export function findCodexbarBinary(configuredPath) {
    if (configuredPath && configuredPath.length > 0) {
        const file = Gio.File.new_for_path(configuredPath);
        if (file.query_exists(null))
            return configuredPath;
    }

    // Search PATH
    const path = GLib.find_program_in_path('codexbar');
    return path ?? null;
}

/**
 * Run `codexbar usage --json` and parse the JSON output.
 *
 * @param {string} binaryPath - Full path to the codexbar binary
 * @param {string[]} providers - Array of provider IDs to query (empty = all)
 * @param {Gio.Cancellable|null} cancellable - Optional cancellable
 * @returns {Promise<object[]>} Parsed array of ProviderPayload objects
 */
export function fetchUsage(binaryPath, providers, cancellable = null) {
    return new Promise((resolve, reject) => {
        const argv = [binaryPath, 'usage', '--json', '--status'];

        // Add provider filter if specified
        for (const p of providers)
            argv.push('--provider', p);

        let proc;
        try {
            proc = Gio.Subprocess.new(
                argv,
                Gio.SubprocessFlags.STDOUT_PIPE | Gio.SubprocessFlags.STDERR_PIPE
            );
        } catch (e) {
            reject(new Error(`Failed to spawn codexbar: ${e.message}`));
            return;
        }

        proc.communicate_utf8_async(null, cancellable, (subprocess, result) => {
            try {
                const [ok, stdout, stderr] = subprocess.communicate_utf8_finish(result);

                if (!subprocess.get_successful()) {
                    const code = subprocess.get_exit_status();
                    const msg = stderr?.trim() || `codexbar exited with code ${code}`;
                    reject(new Error(msg));
                    return;
                }

                if (!stdout || stdout.trim().length === 0) {
                    resolve([]);
                    return;
                }

                const data = JSON.parse(stdout);
                resolve(Array.isArray(data) ? data : [data]);
            } catch (e) {
                reject(new Error(`Failed to parse codexbar output: ${e.message}`));
            }
        });
    });
}

/**
 * Run `codexbar cost --json` for cost/usage data.
 *
 * @param {string} binaryPath
 * @param {string} provider - Provider ID ('codex' or 'claude')
 * @param {Gio.Cancellable|null} cancellable
 * @returns {Promise<object>}
 */
export function fetchCost(binaryPath, provider, cancellable = null) {
    return new Promise((resolve, reject) => {
        const argv = [binaryPath, 'cost', '--json', '--provider', provider];

        let proc;
        try {
            proc = Gio.Subprocess.new(
                argv,
                Gio.SubprocessFlags.STDOUT_PIPE | Gio.SubprocessFlags.STDERR_PIPE
            );
        } catch (e) {
            reject(new Error(`Failed to spawn codexbar cost: ${e.message}`));
            return;
        }

        proc.communicate_utf8_async(null, cancellable, (subprocess, result) => {
            try {
                const [ok, stdout, stderr] = subprocess.communicate_utf8_finish(result);

                if (!subprocess.get_successful()) {
                    reject(new Error(stderr?.trim() || 'codexbar cost failed'));
                    return;
                }

                resolve(stdout ? JSON.parse(stdout) : null);
            } catch (e) {
                reject(new Error(`Failed to parse cost output: ${e.message}`));
            }
        });
    });
}

/**
 * Format a remaining-percent value as a human-readable string.
 *
 * @param {number} remainingPercent
 * @returns {string}
 */
export function formatPercent(remainingPercent) {
    if (remainingPercent == null || isNaN(remainingPercent))
        return '?%';
    return `${Math.round(Math.max(0, Math.min(100, remainingPercent)))}%`;
}

/**
 * Format a Date (or ISO string) as a human-readable countdown.
 *
 * @param {string|null} isoString
 * @returns {string}
 */
export function formatResetCountdown(isoString) {
    if (!isoString)
        return '';

    const resetDate = new Date(isoString);
    const now = new Date();
    const diffMs = resetDate.getTime() - now.getTime();

    if (diffMs <= 0)
        return 'now';

    const diffMin = Math.floor(diffMs / 60000);
    if (diffMin < 60)
        return `${diffMin}m`;

    const hours = Math.floor(diffMin / 60);
    const mins = diffMin % 60;
    if (hours < 24)
        return mins > 0 ? `${hours}h ${mins}m` : `${hours}h`;

    const days = Math.floor(hours / 24);
    const remHours = hours % 24;
    return remHours > 0 ? `${days}d ${remHours}h` : `${days}d`;
}

/**
 * Determine CSS class based on remaining percentage.
 *
 * @param {number} remainingPercent
 * @returns {string}
 */
export function usageStyleClass(remainingPercent) {
    if (remainingPercent < 10) return 'usage-critical';
    if (remainingPercent < 25) return 'usage-warning';
    return 'usage-good';
}

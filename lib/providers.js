/**
 * Provider metadata catalog — mirrors CodexBar's UsageProvider enum and ProviderMetadata.
 *
 * Each entry maps the CLI provider ID to display metadata used by the GNOME extension.
 */

export const PROVIDERS = {
    codex: {
        id: 'codex',
        displayName: 'Codex',
        sessionLabel: 'Session',
        weeklyLabel: 'Weekly',
        iconName: 'codex-symbolic',
        fallbackIcon: 'application-x-executable-symbolic',
        settingsKey: 'provider-codex',
        supportsCredits: true,
        dashboardURL: 'https://platform.openai.com/usage',
        statusPageURL: 'https://status.openai.com',
    },
    claude: {
        id: 'claude',
        displayName: 'Claude',
        sessionLabel: 'Session (5h)',
        weeklyLabel: 'Weekly',
        iconName: 'claude-symbolic',
        fallbackIcon: 'dialog-information-symbolic',
        settingsKey: 'provider-claude',
        supportsCredits: false,
        dashboardURL: 'https://claude.ai/settings/usage',
        statusPageURL: 'https://status.anthropic.com',
    },
    cursor: {
        id: 'cursor',
        displayName: 'Cursor',
        sessionLabel: 'Requests',
        weeklyLabel: 'Monthly',
        iconName: 'cursor-symbolic',
        fallbackIcon: 'edit-symbolic',
        settingsKey: 'provider-cursor',
        supportsCredits: false,
        dashboardURL: 'https://www.cursor.com/settings',
        statusPageURL: null,
    },
    gemini: {
        id: 'gemini',
        displayName: 'Gemini',
        sessionLabel: 'Quota',
        weeklyLabel: 'Daily',
        iconName: 'gemini-symbolic',
        fallbackIcon: 'weather-clear-symbolic',
        settingsKey: 'provider-gemini',
        supportsCredits: false,
        dashboardURL: null,
        statusPageURL: null,
    },
    opencode: {
        id: 'opencode',
        displayName: 'OpenCode',
        sessionLabel: 'Session',
        weeklyLabel: 'Weekly',
        iconName: 'opencode-symbolic',
        fallbackIcon: 'utilities-terminal-symbolic',
        settingsKey: 'provider-opencode',
        supportsCredits: false,
        dashboardURL: null,
        statusPageURL: null,
    },
    factory: {
        id: 'factory',
        displayName: 'Droid (Factory)',
        sessionLabel: 'Session',
        weeklyLabel: 'Monthly',
        iconName: 'factory-symbolic',
        fallbackIcon: 'emblem-system-symbolic',
        settingsKey: 'provider-factory',
        supportsCredits: false,
        dashboardURL: null,
        statusPageURL: null,
    },
    antigravity: {
        id: 'antigravity',
        displayName: 'Antigravity',
        sessionLabel: 'Session',
        weeklyLabel: 'Weekly',
        iconName: 'antigravity-symbolic',
        fallbackIcon: 'go-up-symbolic',
        settingsKey: 'provider-antigravity',
        supportsCredits: false,
        dashboardURL: null,
        statusPageURL: null,
    },
    copilot: {
        id: 'copilot',
        displayName: 'Copilot',
        sessionLabel: 'Completions',
        weeklyLabel: 'Monthly',
        iconName: 'copilot-symbolic',
        fallbackIcon: 'accessories-text-editor-symbolic',
        settingsKey: 'provider-copilot',
        supportsCredits: false,
        dashboardURL: 'https://github.com/settings/copilot',
        statusPageURL: 'https://www.githubstatus.com',
    },
    zai: {
        id: 'zai',
        displayName: 'z.ai',
        sessionLabel: 'Quota',
        weeklyLabel: 'Window',
        iconName: 'zai-symbolic',
        fallbackIcon: 'starred-symbolic',
        settingsKey: 'provider-zai',
        supportsCredits: true,
        dashboardURL: null,
        statusPageURL: null,
    },
    minimax: {
        id: 'minimax',
        displayName: 'MiniMax',
        sessionLabel: 'Session',
        weeklyLabel: 'Weekly',
        iconName: 'minimax-symbolic',
        fallbackIcon: 'media-playback-start-symbolic',
        settingsKey: 'provider-minimax',
        supportsCredits: false,
        dashboardURL: null,
        statusPageURL: null,
    },
    kimi: {
        id: 'kimi',
        displayName: 'Kimi',
        sessionLabel: 'Rate Limit (5h)',
        weeklyLabel: 'Weekly',
        iconName: 'kimi-symbolic',
        fallbackIcon: 'weather-few-clouds-symbolic',
        settingsKey: 'provider-kimi',
        supportsCredits: false,
        dashboardURL: null,
        statusPageURL: null,
    },
    kimik2: {
        id: 'kimik2',
        displayName: 'Kimi K2',
        sessionLabel: 'Credits',
        weeklyLabel: 'Total',
        iconName: 'kimik2-symbolic',
        fallbackIcon: 'weather-few-clouds-symbolic',
        settingsKey: 'provider-kimik2',
        supportsCredits: true,
        dashboardURL: null,
        statusPageURL: null,
    },
    kiro: {
        id: 'kiro',
        displayName: 'Kiro',
        sessionLabel: 'Credits',
        weeklyLabel: 'Monthly',
        iconName: 'kiro-symbolic',
        fallbackIcon: 'object-select-symbolic',
        settingsKey: 'provider-kiro',
        supportsCredits: true,
        dashboardURL: null,
        statusPageURL: null,
    },
    vertexai: {
        id: 'vertexai',
        displayName: 'Vertex AI',
        sessionLabel: 'Cost',
        weeklyLabel: 'Monthly',
        iconName: 'vertexai-symbolic',
        fallbackIcon: 'network-server-symbolic',
        settingsKey: 'provider-vertexai',
        supportsCredits: false,
        dashboardURL: 'https://console.cloud.google.com/vertex-ai',
        statusPageURL: null,
    },
    augment: {
        id: 'augment',
        displayName: 'Augment',
        sessionLabel: 'Credits',
        weeklyLabel: 'Monthly',
        iconName: 'augment-symbolic',
        fallbackIcon: 'list-add-symbolic',
        settingsKey: 'provider-augment',
        supportsCredits: true,
        dashboardURL: null,
        statusPageURL: null,
    },
    jetbrains: {
        id: 'jetbrains',
        displayName: 'JetBrains AI',
        sessionLabel: 'Credits',
        weeklyLabel: 'Monthly',
        iconName: 'jetbrains-symbolic',
        fallbackIcon: 'applications-engineering-symbolic',
        settingsKey: 'provider-jetbrains',
        supportsCredits: true,
        dashboardURL: null,
        statusPageURL: null,
    },
    amp: {
        id: 'amp',
        displayName: 'Amp',
        sessionLabel: 'Usage',
        weeklyLabel: 'Monthly',
        iconName: 'amp-symbolic',
        fallbackIcon: 'audio-volume-high-symbolic',
        settingsKey: 'provider-amp',
        supportsCredits: false,
        dashboardURL: null,
        statusPageURL: null,
    },
    synthetic: {
        id: 'synthetic',
        displayName: 'Synthetic',
        sessionLabel: 'Session',
        weeklyLabel: 'Weekly',
        iconName: 'synthetic-symbolic',
        fallbackIcon: 'applications-science-symbolic',
        settingsKey: 'provider-synthetic',
        supportsCredits: false,
        dashboardURL: null,
        statusPageURL: null,
    },
};

/**
 * Return an ordered list of provider IDs.
 */
export function getProviderIds() {
    return Object.keys(PROVIDERS);
}

/**
 * Get provider metadata by CLI id.
 * @param {string} id
 * @returns {object|null}
 */
export function getProvider(id) {
    return PROVIDERS[id] ?? null;
}

/**
 * Return only the providers that are enabled in GSettings.
 * @param {Gio.Settings} settings
 * @returns {object[]}
 */
export function getEnabledProviders(settings) {
    return Object.values(PROVIDERS).filter(p => {
        try {
            return settings.get_boolean(p.settingsKey);
        } catch {
            return false;
        }
    });
}

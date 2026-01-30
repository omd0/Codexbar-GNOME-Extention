import St from 'gi://St';
import Clutter from 'gi://Clutter';
import * as PopupMenu from 'resource:///org/gnome/shell/ui/popupMenu.js';
import { PROVIDERS } from './providers.js';
import {
    formatPercent,
    formatResetCountdown,
    usageStyleClass,
} from './cliWrapper.js';

export function buildMenuFromPayloads(menu, payloads, settings) {
    menu.removeAll();

    if (!payloads || payloads.length === 0) {
        const emptyItem = new PopupMenu.PopupMenuItem('No provider data available');
        emptyItem.setSensitive(false);
        menu.addMenuItem(emptyItem);
        return;
    }

    for (const payload of payloads) {
        const meta = PROVIDERS[payload.provider];
        if (!meta) continue;

        try {
            if (settings.get_boolean(meta.settingsKey) === false)
                continue;
        } catch {
            // key missing — show by default
        }

        const section = new PopupMenu.PopupMenuSection();
        _buildProviderSection(section, payload, meta);
        menu.addMenuItem(section);
        menu.addMenuItem(new PopupMenu.PopupSeparatorMenuItem());
    }
}

function _buildProviderSection(section, payload, meta) {
    const headerBox = new St.BoxLayout({
        style_class: 'codexbar-provider-header',
        x_expand: true,
    });

    const icon = new St.Icon({
        icon_name: meta.fallbackIcon,
        style_class: 'popup-menu-icon',
        icon_size: 16,
    });
    headerBox.add_child(icon);

    const nameLabel = new St.Label({
        text: meta.displayName,
        style_class: 'codexbar-provider-name',
        y_align: Clutter.ActorAlign.CENTER,
    });
    headerBox.add_child(nameLabel);

    if (payload.error) {
        const errLabel = new St.Label({
            text: 'Error',
            style_class: 'codexbar-error-badge',
            y_align: Clutter.ActorAlign.CENTER,
        });
        headerBox.add_child(errLabel);
    }

    if (payload.status?.indicator && payload.status.indicator !== 'none') {
        const statusLabel = new St.Label({
            text: _statusEmoji(payload.status.indicator),
            y_align: Clutter.ActorAlign.CENTER,
        });
        headerBox.add_child(statusLabel);
    }

    const headerItem = new PopupMenu.PopupBaseMenuItem({ reactive: false });
    headerItem.add_child(headerBox);
    section.addMenuItem(headerItem);

    if (payload.error) {
        const errItem = new PopupMenu.PopupMenuItem(
            payload.error.message || 'Unknown error'
        );
        errItem.setSensitive(false);
        errItem.label.add_style_class_name('codexbar-error-text');
        section.addMenuItem(errItem);
        return;
    }

    const usage = payload.usage;
    if (!usage) return;

    if (usage.primary) {
        _addRateRow(section, meta.sessionLabel, usage.primary);
    }

    if (usage.secondary) {
        _addRateRow(section, meta.weeklyLabel, usage.secondary);
    }

    if (usage.tertiary) {
        _addRateRow(section, 'Opus', usage.tertiary);
    }

    if (payload.credits?.remaining != null) {
        const creditsItem = new PopupMenu.PopupMenuItem(
            `Credits: ${payload.credits.remaining.toFixed(2)}`
        );
        creditsItem.setSensitive(false);
        section.addMenuItem(creditsItem);
    }

    if (usage.identity?.accountEmail) {
        const accountItem = new PopupMenu.PopupMenuItem(
            `Account: ${usage.identity.accountEmail}`
        );
        accountItem.setSensitive(false);
        accountItem.label.add_style_class_name('codexbar-subtle');
        section.addMenuItem(accountItem);
    }

    if (meta.dashboardURL) {
        const dashItem = new PopupMenu.PopupMenuItem('Open Dashboard');
        dashItem.connect('activate', () => {
            const ctx = global.create_app_launch_context(0, -1);
            try {
                const { Gio } = imports.gi;
                Gio.AppInfo.launch_default_for_uri(meta.dashboardURL, ctx);
            } catch {
                // Fallback: import at top level is ESM; this is fine for GNOME 45+
                import('gi://Gio').then(({ default: Gio }) => {
                    Gio.AppInfo.launch_default_for_uri(meta.dashboardURL, ctx);
                });
            }
        });
        section.addMenuItem(dashItem);
    }
}

function _addRateRow(section, label, rateWindow) {
    const remaining = rateWindow.remainingPercent ?? (100 - (rateWindow.usedPercent ?? 0));
    const styleClass = usageStyleClass(remaining);
    const pctText = formatPercent(remaining);
    const resetText = formatResetCountdown(rateWindow.resetsAt);

    const box = new St.BoxLayout({
        style_class: 'codexbar-rate-row',
        x_expand: true,
    });

    const labelWidget = new St.Label({
        text: `${label}:`,
        style_class: 'codexbar-rate-label',
        x_expand: true,
        y_align: Clutter.ActorAlign.CENTER,
    });
    box.add_child(labelWidget);

    const barOuter = new St.BoxLayout({
        style_class: 'codexbar-bar-outer',
        y_align: Clutter.ActorAlign.CENTER,
    });

    const barFill = new St.Widget({
        style_class: `codexbar-bar-fill ${styleClass}`,
        width: Math.round((remaining / 100) * 80),
        height: 8,
    });
    barOuter.add_child(barFill);
    box.add_child(barOuter);

    const pctLabel = new St.Label({
        text: pctText,
        style_class: `codexbar-pct ${styleClass}`,
        y_align: Clutter.ActorAlign.CENTER,
    });
    box.add_child(pctLabel);

    if (resetText) {
        const resetLabel = new St.Label({
            text: resetText,
            style_class: 'codexbar-reset',
            y_align: Clutter.ActorAlign.CENTER,
        });
        box.add_child(resetLabel);
    }

    const item = new PopupMenu.PopupBaseMenuItem({ reactive: false });
    item.add_child(box);
    section.addMenuItem(item);
}

function _statusEmoji(indicator) {
    switch (indicator) {
    case 'minor': return '\u26a0';       // warning
    case 'major': return '\u26d4';       // no entry
    case 'critical': return '\ud83d\udea8'; // rotating light
    case 'maintenance': return '\ud83d\udee0'; // wrench
    default: return '\u2753';            // question mark
    }
}

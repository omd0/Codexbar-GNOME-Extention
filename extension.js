import GLib from 'gi://GLib';
import Gio from 'gi://Gio';
import St from 'gi://St';
import Clutter from 'gi://Clutter';

import { Extension } from 'resource:///org/gnome/shell/extensions/extension.js';
import * as Main from 'resource:///org/gnome/shell/ui/main.js';
import * as PanelMenu from 'resource:///org/gnome/shell/ui/panelMenu.js';
import * as PopupMenu from 'resource:///org/gnome/shell/ui/popupMenu.js';

import { findCodexbarBinary, fetchUsage, formatPercent, usageStyleClass } from './lib/cliWrapper.js';
import { getEnabledProviders } from './lib/providers.js';
import { buildMenuFromPayloads } from './lib/menuBuilder.js';

const PANEL_POSITIONS = { left: 'left', center: 'center', right: 'right' };

export default class CodexBarExtension extends Extension {
    enable() {
        this._settings = this.getSettings();
        this._cancellable = new Gio.Cancellable();
        this._payloads = [];
        this._timerId = null;

        this._indicator = new PanelMenu.Button(0.0, this.metadata.name, false);

        this._panelBox = new St.BoxLayout({ style_class: 'codexbar-indicator' });

        this._panelIcon = new St.Icon({
            icon_name: 'utilities-system-monitor-symbolic',
            style_class: 'system-status-icon',
        });
        this._panelBox.add_child(this._panelIcon);

        this._panelLabel = new St.Label({
            text: '',
            style_class: 'codexbar-panel-label',
            y_align: Clutter.ActorAlign.CENTER,
        });
        this._panelBox.add_child(this._panelLabel);

        this._indicator.add_child(this._panelBox);

        const position = this._settings.get_string('panel-position');
        Main.panel.addToStatusArea(this.uuid, this._indicator, 0,
            PANEL_POSITIONS[position] ?? 'right');

        this._settings.bind('show-indicator', this._indicator, 'visible',
            Gio.SettingsBindFlags.DEFAULT);

        this._settingsChangedId = this._settings.connect('changed', (_s, key) => {
            if (key === 'refresh-interval')
                this._restartTimer();
            else if (key.startsWith('provider-'))
                this._refresh();
        });

        this._addStaticMenuItems();
        this._refresh();
        this._restartTimer();
    }

    disable() {
        this._stopTimer();

        if (this._settingsChangedId) {
            this._settings.disconnect(this._settingsChangedId);
            this._settingsChangedId = null;
        }

        this._cancellable.cancel();
        this._cancellable = null;
        this._settings = null;
        this._payloads = [];

        this._indicator?.destroy();
        this._indicator = null;
        this._panelIcon = null;
        this._panelLabel = null;
        this._panelBox = null;
    }

    _addStaticMenuItems() {
        this._dynamicSection = new PopupMenu.PopupMenuSection();
        this._indicator.menu.addMenuItem(this._dynamicSection);

        this._indicator.menu.addMenuItem(new PopupMenu.PopupSeparatorMenuItem());

        const refreshItem = new PopupMenu.PopupMenuItem('Refresh Now');
        refreshItem.connect('activate', () => this._refresh());
        this._indicator.menu.addMenuItem(refreshItem);

        this._indicator.menu.addAction('Preferences', () => this.openPreferences());

        this._lastUpdatedItem = new PopupMenu.PopupMenuItem('');
        this._lastUpdatedItem.setSensitive(false);
        this._lastUpdatedItem.label.add_style_class_name('codexbar-footer');
        this._indicator.menu.addMenuItem(this._lastUpdatedItem);
    }

    _restartTimer() {
        this._stopTimer();
        const interval = this._settings.get_int('refresh-interval');
        if (interval <= 0) return;

        this._timerId = GLib.timeout_add_seconds(
            GLib.PRIORITY_DEFAULT,
            interval,
            () => {
                this._refresh();
                return GLib.SOURCE_CONTINUE;
            }
        );
    }

    _stopTimer() {
        if (this._timerId) {
            GLib.source_remove(this._timerId);
            this._timerId = null;
        }
    }

    async _refresh() {
        const binaryPath = findCodexbarBinary(
            this._settings.get_string('codexbar-path')
        );

        if (!binaryPath) {
            this._panelLabel.set_text('?');
            this._showError('codexbar binary not found. Install it or set the path in Preferences.');
            return;
        }

        const enabledProviders = getEnabledProviders(this._settings);
        if (enabledProviders.length === 0) {
            this._panelLabel.set_text('--');
            this._showError('No providers enabled. Open Preferences to enable providers.');
            return;
        }

        const providerIds = enabledProviders.map(p => p.id);

        try {
            this._payloads = await fetchUsage(binaryPath, providerIds, this._cancellable);
            this._updateMenu();
            this._updatePanelLabel();
            this._lastUpdatedItem.label.set_text(
                `Updated: ${new Date().toLocaleTimeString()}`
            );
        } catch (e) {
            if (!e.message?.includes('cancelled'))
                this._showError(e.message);
        }
    }

    _updateMenu() {
        this._dynamicSection.removeAll();
        buildMenuFromPayloads(this._dynamicSection, this._payloads, this._settings);
    }

    _updatePanelLabel() {
        if (!this._settings.get_boolean('show-percentage')) {
            this._panelLabel.set_text('');
            return;
        }

        const summaries = [];
        for (const p of this._payloads) {
            if (p.error || !p.usage?.primary) continue;
            const remaining = p.usage.primary.remainingPercent
                ?? (100 - (p.usage.primary.usedPercent ?? 0));
            summaries.push(remaining);
        }

        if (summaries.length === 0) {
            this._panelLabel.set_text('');
            return;
        }

        const lowest = Math.min(...summaries);
        this._panelLabel.set_text(formatPercent(lowest));

        const styleClass = usageStyleClass(lowest);
        this._panelLabel.style_class = `codexbar-panel-label codexbar-pct ${styleClass}`;
    }

    _showError(message) {
        this._dynamicSection.removeAll();
        const item = new PopupMenu.PopupMenuItem(message);
        item.setSensitive(false);
        item.label.add_style_class_name('codexbar-error-text');
        this._dynamicSection.addMenuItem(item);
    }
}

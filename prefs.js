import Gio from 'gi://Gio';
import Gtk from 'gi://Gtk?version=4.0';
import Adw from 'gi://Adw';

import { ExtensionPreferences, gettext as _ } from 'resource:///org/gnome/Shell/Extensions/js/extensions/prefs.js';

const PROVIDER_ROWS = [
    { key: 'provider-codex',        title: 'Codex',           subtitle: 'OpenAI Codex CLI usage' },
    { key: 'provider-claude',       title: 'Claude',          subtitle: 'Anthropic Claude session + weekly' },
    { key: 'provider-cursor',       title: 'Cursor',          subtitle: 'Cursor editor requests' },
    { key: 'provider-gemini',       title: 'Gemini',          subtitle: 'Google Gemini quota' },
    { key: 'provider-opencode',     title: 'OpenCode',        subtitle: 'OpenCode usage' },
    { key: 'provider-factory',      title: 'Droid (Factory)', subtitle: 'Factory / Droid usage' },
    { key: 'provider-antigravity',  title: 'Antigravity',     subtitle: 'Antigravity local probe' },
    { key: 'provider-copilot',      title: 'Copilot',         subtitle: 'GitHub Copilot usage' },
    { key: 'provider-zai',          title: 'z.ai',            subtitle: 'z.ai quota + MCP windows' },
    { key: 'provider-minimax',      title: 'MiniMax',         subtitle: 'MiniMax usage' },
    { key: 'provider-kimi',         title: 'Kimi',            subtitle: 'Kimi weekly quota + rate limit' },
    { key: 'provider-kimik2',       title: 'Kimi K2',         subtitle: 'Kimi K2 credit-based usage' },
    { key: 'provider-kiro',         title: 'Kiro',            subtitle: 'Kiro monthly credits' },
    { key: 'provider-vertexai',     title: 'Vertex AI',       subtitle: 'Google Cloud Vertex AI cost tracking' },
    { key: 'provider-augment',      title: 'Augment',         subtitle: 'Augment credits monitoring' },
    { key: 'provider-jetbrains',    title: 'JetBrains AI',    subtitle: 'JetBrains AI monthly credits' },
    { key: 'provider-amp',          title: 'Amp',             subtitle: 'Amp free usage tracking' },
    { key: 'provider-synthetic',    title: 'Synthetic',       subtitle: 'Synthetic test provider' },
];

const REFRESH_OPTIONS = [
    { value: 0,   label: 'Manual only' },
    { value: 60,  label: '1 minute' },
    { value: 120, label: '2 minutes' },
    { value: 300, label: '5 minutes' },
    { value: 900, label: '15 minutes' },
];

const POSITION_OPTIONS = [
    { value: 'left',   label: 'Left' },
    { value: 'center', label: 'Center' },
    { value: 'right',  label: 'Right' },
];

export default class CodexBarPreferences extends ExtensionPreferences {
    fillPreferencesWindow(window) {
        const settings = this.getSettings();
        window._settings = settings;

        this._addGeneralPage(window, settings);
        this._addProvidersPage(window, settings);
        this._addDisplayPage(window, settings);
    }

    _addGeneralPage(window, settings) {
        const page = new Adw.PreferencesPage({
            title: _('General'),
            icon_name: 'preferences-system-symbolic',
        });
        window.add(page);

        const mainGroup = new Adw.PreferencesGroup({
            title: _('CodexBar'),
            description: _('General extension settings'),
        });
        page.add(mainGroup);

        const showRow = new Adw.SwitchRow({
            title: _('Show Indicator'),
            subtitle: _('Show the CodexBar indicator in the panel'),
        });
        settings.bind('show-indicator', showRow, 'active', Gio.SettingsBindFlags.DEFAULT);
        mainGroup.add(showRow);

        const refreshRow = this._createComboRow(
            _('Refresh Interval'),
            _('How often to poll for updated usage data'),
            REFRESH_OPTIONS,
            settings.get_int('refresh-interval')
        );
        refreshRow.connect('notify::selected', () => {
            const idx = refreshRow.selected;
            if (idx >= 0 && idx < REFRESH_OPTIONS.length)
                settings.set_int('refresh-interval', REFRESH_OPTIONS[idx].value);
        });
        mainGroup.add(refreshRow);

        const positionRow = this._createComboRow(
            _('Panel Position'),
            _('Where to place the indicator in the panel'),
            POSITION_OPTIONS,
            settings.get_string('panel-position'),
            true
        );
        positionRow.connect('notify::selected', () => {
            const idx = positionRow.selected;
            if (idx >= 0 && idx < POSITION_OPTIONS.length)
                settings.set_string('panel-position', POSITION_OPTIONS[idx].value);
        });
        mainGroup.add(positionRow);

        const cliGroup = new Adw.PreferencesGroup({
            title: _('CLI Binary'),
            description: _('Path to the codexbar command-line binary'),
        });
        page.add(cliGroup);

        const pathRow = new Adw.EntryRow({
            title: _('codexbar Path'),
            show_apply_button: true,
        });
        pathRow.set_text(settings.get_string('codexbar-path'));
        pathRow.connect('apply', () => {
            settings.set_string('codexbar-path', pathRow.get_text());
        });
        cliGroup.add(pathRow);
    }

    _addProvidersPage(window, settings) {
        const page = new Adw.PreferencesPage({
            title: _('Providers'),
            icon_name: 'network-server-symbolic',
        });
        window.add(page);

        const group = new Adw.PreferencesGroup({
            title: _('AI Providers'),
            description: _('Enable or disable individual providers. Only enabled providers will be polled.'),
        });
        page.add(group);

        for (const { key, title, subtitle } of PROVIDER_ROWS) {
            const row = new Adw.SwitchRow({ title: _(title), subtitle: _(subtitle) });
            settings.bind(key, row, 'active', Gio.SettingsBindFlags.DEFAULT);
            group.add(row);
        }
    }

    _addDisplayPage(window, settings) {
        const page = new Adw.PreferencesPage({
            title: _('Display'),
            icon_name: 'preferences-desktop-display-symbolic',
        });
        window.add(page);

        const group = new Adw.PreferencesGroup({
            title: _('Panel Display'),
            description: _('Configure what appears in the top panel'),
        });
        page.add(group);

        const pctRow = new Adw.SwitchRow({
            title: _('Show Percentage'),
            subtitle: _('Display lowest remaining % next to the panel icon'),
        });
        settings.bind('show-percentage', pctRow, 'active', Gio.SettingsBindFlags.DEFAULT);
        group.add(pctRow);

        const nameRow = new Adw.SwitchRow({
            title: _('Show Provider Name'),
            subtitle: _('Display the provider name in the panel'),
        });
        settings.bind('show-provider-name', nameRow, 'active', Gio.SettingsBindFlags.DEFAULT);
        group.add(nameRow);

        const compactRow = new Adw.SwitchRow({
            title: _('Compact Menu'),
            subtitle: _('Use a denser layout in the dropdown menu'),
        });
        settings.bind('compact-menu', compactRow, 'active', Gio.SettingsBindFlags.DEFAULT);
        group.add(compactRow);
    }

    _createComboRow(title, subtitle, options, currentValue, isString = false) {
        const model = new Gtk.StringList();
        let selectedIdx = 0;

        for (let i = 0; i < options.length; i++) {
            model.append(options[i].label);
            if (isString ? options[i].value === currentValue : options[i].value === currentValue)
                selectedIdx = i;
        }

        return new Adw.ComboRow({
            title: _(title),
            subtitle: _(subtitle),
            model,
            selected: selectedIdx,
        });
    }
}

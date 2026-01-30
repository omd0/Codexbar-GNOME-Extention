# CodexBar GNOME Extension

GNOME Shell extension that monitors AI provider usage and credits from the panel. Wraps the [codexbar](https://github.com/steipete/CodexBar) CLI binary.

![GNOME 45+](https://img.shields.io/badge/GNOME-45%2B-blue)
![License: MIT](https://img.shields.io/badge/License-MIT-green)

## Supported Providers (17)

| Provider | ID |
|----------|----|
| Codex | `codex` |
| Claude | `claude` |
| Cursor | `cursor` |
| Gemini | `gemini` |
| OpenCode | `opencode` |
| Droid (Factory) | `factory` |
| Antigravity | `antigravity` |
| Copilot | `copilot` |
| z.ai | `zai` |
| MiniMax | `minimax` |
| Kimi | `kimi` |
| Kimi K2 | `kimik2` |
| Kiro | `kiro` |
| Vertex AI | `vertexai` |
| Augment | `augment` |
| JetBrains AI | `jetbrains` |
| Amp | `amp` |

## Requirements

- **GNOME Shell 45+** (Ubuntu 24.04+, Fedora 39+, Arch current)
- **`codexbar` CLI** installed and in PATH

### Install codexbar CLI

```bash
# Homebrew (Linux)
brew install steipete/tap/codexbar

# Or download from GitHub Releases
# https://github.com/steipete/CodexBar/releases
```

## Install Extension

### From Source

```bash
git clone https://github.com/omd0/Codexbar-GNOME-Extention.git
cd Codexbar-GNOME-Extention
make install
```

Then restart GNOME Shell:
- **X11**: `Alt+F2` → type `r` → Enter
- **Wayland**: Log out and log back in

Enable the extension:
```bash
gnome-extensions enable codexbar@omd0.github.io
```

### From Zip

```bash
make pack
gnome-extensions install codexbar-gnome-extension.zip
```

## Usage

Once enabled, a meter icon appears in the GNOME panel showing the lowest remaining usage percentage across your enabled providers.

Click the icon to see:
- Per-provider usage bars (session/weekly/monthly)
- Remaining percentages with color coding (green/yellow/red)
- Reset countdowns
- Credits remaining (where applicable)
- Provider status indicators
- Quick links to provider dashboards

### Preferences

Open via the extension menu or:
```bash
gnome-extensions prefs codexbar@omd0.github.io
```

Configure:
- **General**: refresh interval, panel position, codexbar binary path
- **Providers**: toggle each of the 17 providers on/off
- **Display**: panel percentage, provider name, compact menu mode

## Development

```bash
# Compile schemas (required after schema changes)
make schemas

# Install to local extensions directory
make install

# Package as zip for distribution
make pack

# Uninstall
make uninstall

# View extension logs
journalctl -f -o cat /usr/bin/gnome-shell
```

## Architecture

```
extension.js          Main entry — panel indicator, refresh loop, menu
prefs.js              Preferences UI (Adw/GTK4)
stylesheet.css        St widget styling
lib/
  cliWrapper.js       Spawns codexbar CLI, parses JSON
  providers.js        Provider metadata catalog (17 providers)
  menuBuilder.js      Builds popup menu from CLI payloads
schemas/
  *.gschema.xml       GSettings schema (toggles, intervals, paths)
icons/
  *.svg               Symbolic icons
```

The extension calls `codexbar usage --json --status` periodically and renders the JSON output as a panel menu. All provider logic stays in the codexbar binary — the extension is a pure presentation layer.

## Credits

Based on [CodexBar](https://github.com/steipete/CodexBar) by Peter Steinberger (MIT).

## License

MIT

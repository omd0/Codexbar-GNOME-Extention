UUID = codexbar@omd0.github.io
INSTALL_DIR = $(HOME)/.local/share/gnome-shell/extensions/$(UUID)
SCHEMAS_DIR = $(INSTALL_DIR)/schemas
PACK_NAME = codexbar-gnome-extension.zip

.PHONY: all install uninstall schemas pack clean enable disable restart

all: schemas

schemas: schemas/gschemas.compiled

schemas/gschemas.compiled: schemas/org.gnome.shell.extensions.codexbar.gschema.xml
	glib-compile-schemas schemas/

install: schemas
	@mkdir -p $(INSTALL_DIR)/lib $(INSTALL_DIR)/schemas $(INSTALL_DIR)/icons
	@cp metadata.json $(INSTALL_DIR)/
	@cp extension.js $(INSTALL_DIR)/
	@cp prefs.js $(INSTALL_DIR)/
	@cp stylesheet.css $(INSTALL_DIR)/
	@cp -r lib/*.js $(INSTALL_DIR)/lib/
	@cp schemas/*.xml $(INSTALL_DIR)/schemas/
	@cp schemas/gschemas.compiled $(INSTALL_DIR)/schemas/
	@cp -r icons/* $(INSTALL_DIR)/icons/ 2>/dev/null || true
	@echo "Installed to $(INSTALL_DIR)"
	@echo "Restart GNOME Shell (Alt+F2 → r) or log out/in to load the extension."

uninstall:
	@rm -rf $(INSTALL_DIR)
	@echo "Uninstalled $(UUID)"

pack: schemas
	@rm -f $(PACK_NAME)
	@zip -r $(PACK_NAME) \
		metadata.json \
		extension.js \
		prefs.js \
		stylesheet.css \
		lib/ \
		schemas/org.gnome.shell.extensions.codexbar.gschema.xml \
		schemas/gschemas.compiled \
		icons/ \
		LICENSE \
		README.md
	@echo "Packed $(PACK_NAME)"

enable:
	gnome-extensions enable $(UUID)

disable:
	gnome-extensions disable $(UUID)

restart:
	@echo "Restarting GNOME Shell..."
	@busctl --user call org.gnome.Shell /org/gnome/Shell org.gnome.Shell Eval s 'Meta.restart("Restarting…", global.context)' 2>/dev/null || \
		echo "Use Alt+F2 → r on X11, or log out/in on Wayland."

clean:
	@rm -f schemas/gschemas.compiled $(PACK_NAME)

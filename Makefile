# Run local v3 docs site with hot reloading hooked up to es-ds-styles and es-ds-components

.PHONY: dev
dev: symlink
	cd es-ds-docs; npm run dev

.PHONY: symlink
symlink:
	cd es-ds-styles; npm link
	cd es-ds-components; npm link
	cd es-ds-components; npm link --no-save @energysage/es-ds-styles
	cd es-ds-docs; npm link @energysage/es-ds-styles @energysage/es-ds-components

# Unlink local v3 docs site from local es-ds-styles and es-ds-components; restore to NPM versions

.PHONY: unlink
unlink:
	cd es-ds-styles; npm unlink @energysage/es-ds-styles
	cd es-ds-components; npm unlink @energysage/es-ds-components
	cd es-ds-components; npm unlink --no-save @energysage/es-ds-styles
	cd es-ds-components; npm install
	cd es-ds-docs; npm unlink --no-save @energysage/es-ds-styles
	cd es-ds-docs; npm unlink --no-save @energysage/es-ds-components
	cd es-ds-docs; npm install

.PHONY: lint
lint:
	npm --prefix es-ds-styles run lint || { echo "Linting failed. Forgot to run 'make format'?"; exit 1; }
	npm --prefix es-ds-components run lint || { echo "Linting failed. Forgot to run 'make format'?"; exit 1; }
	npm --prefix es-ds-docs run lint || { echo "Linting failed. Forgot to run 'make format'?"; exit 1; }

.PHONY: format
format:
	npm --prefix es-ds-components run format
	npm --prefix es-ds-docs run format

.PHONY: test
test:
	npm --prefix es-ds-styles run test
	npm --prefix es-ds-components run test
# TODO: set up testing for es-ds-docs
#	npm --prefix es-ds-docs run test

.PHONY: build
build:
	npm --prefix es-ds-styles run build
	npm --prefix es-ds-docs run build
# es-ds-components does not have a build step

.PHONY: typecheck
typecheck:
	npm --prefix es-ds-docs run typecheck

# Sometimes Called

.PHONY: install
install:
	npm --prefix es-ds-styles install
	npm --prefix es-ds-components install
	npm --prefix es-ds-docs install

# Bootstraping Commands (not reguarly called)

.PHONY: update-package-deps
update-package-deps:
	cd es-ds-docs; npm uninstall @energysage/es-ds-styles && npm install @energysage/es-ds-styles && npm uninstall @energysage/es-ds-components && npm install @energysage/es-ds-components

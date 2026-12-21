# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Repository Overview

This is the **EnergySage Design System (es-ds)** - a Nuxt 4-based design system monorepo containing npm packages and documentation for building EnergySage applications.

## Project Structure

The repository consists of 3 main packages:

- **es-ds-styles/**: Bootstrap 4-based SASS/CSS framework with EnergySage customizations
- **es-ds-components/**: Nuxt 4 component library built on PrimeVue and Reka UI
- **es-ds-docs/**: Nuxt 4 documentation site

## Development Commands

**Node version:**
The repo uses [`nodenv`](https://github.com/nodenv/nodenv) to manage Node versions, reading the pinned version from `.node-version` at the repo root. Any time `.node-version` changes, run `nodenv install` to install the declared version before `make install`, otherwise `node`/`npm` may fail or resolve to the wrong version.

**Setup and Installation:**
```bash
make install && make symlink  # Install deps and link local packages
```

**Development Workflow:**
```bash
make dev                      # Start docs site with hot reloading
make unlink                   # Restore to NPM versions
```

**Code Quality:**
```bash
make lint                     # Lint all packages
make format                   # Format code in components and docs
make typecheck                # Run TypeScript checks
make test                     # Build es-ds-styles, then run es-ds-components' Vitest suite
```

**Building:**
```bash
make build                    # Build all packages
```

## Architecture Notes

**es-ds-styles** (SASS/CSS):
- Fork of Bootstrap 4 with customized `_variables.scss`
- Uses modern Sass module system and dart-sass compiler
- Build outputs to `dist/css/`
- Contains comprehensive design tokens for colors, typography, spacing

**es-ds-components** (Nuxt 4):
- Component library using PrimeVue (unstyled) and Reka UI as base
- No build step - consumed directly as source
- Uses Vuelidate for form validation
- All components prefixed with `es-`
- Extensive icon library in `components/icon/`

**es-ds-docs** (Nuxt 4):
- Documentation and component showcase
- Uses local linking during development via `make symlink`
- Runs on port 8500 by default
- Contains usage examples and component demos

## Development Patterns

- Components follow PrimeVue/Reka UI patterns but are heavily customized
- SASS uses modern `@use` syntax, not `@import`
- TypeScript is enabled with type checking
- ESLint + Prettier for code formatting
- Uses Plus Jakarta Sans font family

## Docs Pages

Docs pages are read by business, product and design as well as engineers. Model new pages on the autocomplete and data
table pages: a small set of realistic examples, each adding only a few new ideas, explained in plain language.

**Choosing examples**

- Start with a basic example that uses the defaults and needs little or no explanation.
- Build each later example around a real situation, not a single prop, and name its heading after that situation
  ("Requiring a selection from the list", "Tables with many rows"). Group features used together into one example, and
  introduce no more than two or three new ones at a time.
- Before adding an example for a new feature, check whether it fits an existing one.
- Use realistic EnergySage content (solar costs, states, addresses), never placeholders like "Item 1" or "foo".
- Order examples from most to least common use. End with simple states (error, disabled, empty) as a bare gallery, each
  under its own heading with a sentence at most.

**Explaining them**

- Keep the prose under an example to a sentence or two whenever that's enough. Go longer only when an example has more
  to explain, with one short paragraph per feature covering what it does for the person using it and when to use or
  avoid it. Then cut until nothing else can go.
- Write from the user's side, name features in plain words ("freezing the first column") rather than by prop name, and
  give the reason ("so readers can keep reading the article").
- Recommend rather than list ("it's recommended to…", "this is most appropriate when…", "avoid…"), and be honest about
  trade-offs and limits.
- When a behaviour isn't obvious, tell readers how to see it ("Try searching for 'solar'").
- Mention accessibility inline, only where it changes what to choose or do ("Give the table an aria-label so screen
  reader users know which table they've focused"). Don't describe what the component handles on its own.
- Prop names, types, events and ARIA attributes belong in the props, events and slots tables. Name one in prose only
  when the reader has to use it.

## Testing

Unit tests use Vitest, in es-ds-components: `cd es-ds-components && npm test`, or `make test` from the root. A Vitest test
costs milliseconds, so write one for any behavior that can be observed without a real browser. That covers far more
than people assume:

- Rendered markup, element structure, attributes, text content
- Props, defaults, prop → DOM wiring, slots (including scoped and named)
- Computed properties and conditional rendering (`v-if` / `v-show` gates)
- Emitted events, and click/input/change handlers via `trigger()` or `setValue()`
- Pure functions, formatters and composables

### Vitest conventions

- Tests sit next to what they test, named `<file>.test.ts`. `vitest.config.ts` only picks up
  `app/components/**/*.test.ts`, `app/composables/**/*.test.ts` and `app/utils/**/*.test.ts`, and `package.json`'s
  `files` keeps `*.test.ts` out of the published package.
- Composable and util tests run in the plain `node` environment. One that needs a DOM, such as one that mounts an app
  to run watchers, starts with `// @vitest-environment happy-dom` on line 1, as the autocomplete composable tests do.
- Component tests run in the `nuxt` project, so auto-imports (`useId`, `computed`) and globally registered `es-*`
  components resolve. Mount with `mountSuspended` from `@nuxt/test-utils/runtime`, not `mount` from
  `@vue/test-utils`. `es-data-table.test.ts` is the reference.
- Stub Nuxt composables with `mockNuxtImport` from `@nuxt/test-utils/runtime` rather than reaching for real requests.

### What to test: would a user lose something?

Before writing a test, ask: **if this broke in production, would a user lose content, hit a dead link, submit a form
twice, or see wrong data?** If the honest answer is "the spacing would be off", don't write it — a layout regression
is visible, harmless, and caught in review, while a test for it fails on every design change and tells you nothing
you didn't already see.

**Worth testing** (silent, high blast radius): content that disappears · dead or wrong links · forms or controls that
double-submit, emit twice or drop a value · wrong dates, prices or figures · document outline (heading levels) and
accessible names, including the label ↔ control link.

**Not worth testing**: spacing, alignment, column order, colour, breakpoint visibility, which design-system variant
class got applied, pixel-exact image dimensions, a library's own directives or a third-party component's internals, or
the same `v-if` gate re-enumerated across near-identical variants.

### How to assert: prefer targets that survive a refactor

| Stable — assert on these                 | Fragile — avoid                                   |
| ---------------------------------------- | ------------------------------------------------- |
| Function return values                   | Bootstrap/utility class names                     |
| `href` / `src` / `action` values         | Positional lookups (`findAll('div')[1]`)          |
| Emitted events and their payloads        | Exact counts of generic tags (`div`, `span`, `p`) |
| Arguments passed to mocked calls         | Computed styles                                   |
| Visible text content                     | Another component's internals                     |
| Presence/absence of _content_            | The wrapper element the content happens to sit in |
| ARIA roles and accessible names          | Vue internals (`__vnode`, `_instance`)            |

Three corollaries:

- `expect(wrapper.html()).toContain('...')` searches the whole document. It proves a string exists _somewhere_, not
  that it landed on the right element — scope it to the element, or drop it. (`aria-expanded="false"` contains the
  substring `expanded`.)
- Don't assert a prop-forward that only restates the template (`expect(child.props('x')).toBe('x')`) — test the
  behavior once, on the component that owns it.
- If a class **is** the component's entire output, asserting on it is fair: that's the return value, not a proxy for
  styling.

Coverage count is not a goal. Signal density is — a suite that fails on every design change gets ignored, and an
ignored suite catches nothing.

## Key Dependencies

- Vue 3.5+
- Nuxt pinned to one exact version for development, with a temporary peer range until [CEO-1032](https://energysage.atlassian.net/jira/browse/CEO-1032) (see below)
- PrimeVue 3.53 (unstyled components)
- Reka UI 2.2 (headless components)
- Vuelidate 2.x (form validation)
- SASS 1.77+ with modern API

**Nuxt is pinned to one exact version for development.** The `nuxt` spec in `es-ds-components` `devDependencies` and `es-ds-docs` `dependencies` must be the same exact version, and that version must satisfy the `nuxt` range in `es-ds-components` `peerDependencies` (CI checks both). Bump the two exact specs together.

**The peer range is temporary.** `peerDependencies.nuxt` is currently `>=4.5.0 <4.7.0` rather than an exact version, so downstream apps already on Nuxt 4.6.x can install the current es-ds. Once the Nuxt 4.7 upgrade is made ([CEO-1032](https://energysage.atlassian.net/jira/browse/CEO-1032)), return to a single pinned 4.7.x version in all three places, or a peer range like `>=4.7.0 <4.8.0` if an explicit decision is made to keep a range. Any change that narrows the peer range or moves it to a new version is a breaking change for downstream apps; flag it as such.

## Publishing Workflow

This is a public MIT-licensed repository. Versioning, changelogs and npm publishing are fully automated by release-please (`release-please-config.json`, `.github/workflows/release-please.yml`). Never edit package versions, `.release-please-manifest.json` or the `CHANGELOG.md` files by hand, and never publish manually. To finish a release that stopped partway, run the release-please workflow manually on `main`; it skips release-please and publishes only the versions npm doesn't have yet.

- PR titles must follow conventional commits; the type (`feat`, `fix`, etc.) decides the version bump.
- Merging to `main` opens or updates a release PR titled `chore: release es-ds-styles and es-ds-components <version>`. Merging that PR publishes the release.
- es-ds-styles, es-ds-components and es-ds-docs always release together with the same version, and `es-ds-components` requires the exact matching `es-ds-styles` version as a peer dependency.
- Changes that only touch `es-ds-docs` never release; they deploy the docs site on merge.

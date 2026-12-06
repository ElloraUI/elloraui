# ElloraUI 0.1.0 — Release Notes

**Status:** release candidate, prepared 2026-12-06. Not yet published.

## Highlights

ElloraUI now has two supported distribution paths that share the same
components, tokens and accessibility behavior:

1. **`@elloraui/ui`** — install it as a normal dependency.
2. **`@elloraui/cli`** — copy the source into your repository and own it.

## `@elloraui/ui` 0.1.0

- ESM and CommonJS builds
- TypeScript declarations for both module formats
- A single `styles.css` with tokens, theme mapping, typography, animations
  and utilities
- React 19 peer dependency; no provider or proprietary runtime
- Tailwind CSS v4 support via `@theme inline` and `@source`

### Validated core

The initial release is tested around ten components:

| Area | Components |
| --- | --- |
| Actions | Button |
| Forms | Input, Textarea, Checkbox, Switch |
| Data | Badge, Avatar |
| Layout | Separator |
| Navigation | Tabs |
| Feedback | Toast |

The package also exports the wider catalog. Those components are documented
and usable; further hardening is tracked on the roadmap rather than presented
as complete.

## `@elloraui/cli` 0.1.0

- `ellora add <component...>` and `--all`
- `ellora list`
- `ellora remove <component...>`
- `--overwrite`, `--force`, `--cwd`, `--dir`, `--registry`, `--no-install`
- Bundled registry for offline installs
- `.ellora/manifest.json` with SHA-256 hashes
- Dependency detection for npm, pnpm, yarn and bun

## Website

- Rebuilt homepage with announcement, navigation, hero workbench, why,
  playground, showcase, templates, installation, docs and CTA sections
- Real `/blocks`, `/templates`, `/roadmap` and `/changelog` pages
- Command-menu search, light/dark themes and keyboard-accessible navigation
- Documentation rewritten for both install paths

## Upgrade notes

This is the first release; there is no migration path from a previous npm
version.

If you used the old copy-only command syntax, replace:

```bash
npx ellora add button
```

with:

```bash
pnpm dlx @elloraui/cli add button
```

## Known limitations

- Template and block source are previewed on the site but are not distributed
  as copyable source in this release.
- The npm packages are packed and tested locally; publishing requires the
  approval step described in `PUBLISHING.md`.
- The core test suite covers ten components. The remaining catalog entries
  are typechecked and build-tested but do not yet have dedicated interaction
  tests.

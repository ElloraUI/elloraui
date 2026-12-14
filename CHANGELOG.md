# Changelog

All notable changes to the ElloraUI repository are recorded here. Package
changelogs live next to each package.

## [0.3.0] — Unreleased

### Added

- Four animated hero blocks in a new **Hero** block category: `hero-arch`,
  `hero-beams`, `hero-dot-field` and `hero-aurora`.
- A block registry type (`registry:block`). Blocks ship as single source
  files, are published under `/r/<name>.json` and install with
  `pnpm dlx @elloraui/cli add <block>`.
- A browser-style Blocks page with URL-backed category filters, lazy live
  previews, Preview/Code tabs, desktop/tablet/mobile viewports and copyable
  install commands.
- Block documentation at `/docs/blocks`, plus install notes in the README and
  the installation guide.

### Changed

- The Blocks page now uses the same data and source as the registry instead
  of inline page markup.
- The site announcement points at the Hero blocks release.
- The docs section order places Blocks before Templates.

### Removed

- The unused playground and the old hero registry workbench, both superseded
  by the component catalogue and the new block previews.

[0.3.0]: https://github.com/shivamx64/elloraui/releases/tag/v0.3.0

## [0.2.0] — 2026-12-13

### Added

- A **Cards** category with nine production components: Card, Tilt Card,
  Spotlight Card, Image Card, Feature Card, Glass Card, Profile Card, Stats
  Card and Product Card.
- `CardContent` for the foundation card, with `CardBody` kept as a deprecated
  alias.
- Pointer-driven 3D tilt and spotlight cards with no Motion dependency,
  reduced-motion fallbacks and touch-safe defaults.
- Card documentation with live previews, usage, props, customisation,
  dark-mode previews and manual registry access.
- A homepage Cards showcase and a refreshed hero background using the
  ElloraUI arch motif.

### Changed

- Component documentation now opens under `/components/[slug]` inside the
  catalogue shell. Old `/docs/components/*` and `/docs/cards/*` URLs redirect.
- The catalogue moved Card from Layout to Cards and now groups all nine card
  components together.
- The navbar no longer carries a “Get started” button, and the catalogue page
  no longer renders the misplaced “Skip to components” control.
- The global announcement is a narrow blue-to-indigo bar for the v0.2.0 Cards
  release.

### Fixed

- Image Card and Product Card now apply their aspect-ratio and hover-zoom
  classes correctly.
- Image Card and Product Card actions keep their horizontal padding in the
  footer.
- Feature Card children are rendered explicitly when composing custom
  content.

[0.2.0]: https://github.com/shivamx64/elloraui/releases/tag/v0.2.0

## [0.1.0] — 2026-12-06

### Added

- `@elloraui/ui` package with ESM and CommonJS builds, TypeScript
  declarations and a single Tailwind v4 stylesheet.
- `@elloraui/cli` with `add`, `list` and `remove`, a bundled registry,
  dependency detection and a hash-tracked manifest.
- 35 components in the registry, including the ten core release components:
  Button, Input, Textarea, Checkbox, Switch, Badge, Avatar, Separator, Tabs
  and Toast.
- Package tests for the ten core components and integration tests for the
  CLI.
- A rebuilt website: announcement bar, navbar, hero workbench, playground,
  showcase, templates, blocks, roadmap, changelog and docs.
- Light and dark themes, reduced-motion handling, command-menu search and
  keyboard navigation.

### Changed

- Documentation now describes both distribution paths: the npm package and
  copy-and-own source installs.
- Registry categories are Actions, Forms, Navigation, Feedback, Data Display,
  Layout and Overlays.
- Marketing copy no longer claims that ElloraUI has no package or runtime;
  it now describes the absence of a proprietary runtime and provider.

### Removed

- Placeholder blog and changelog pages.
- Unimplemented `ellora update` and `ellora info` commands from the docs.
- The old `npx ellora add` syntax in favor of `pnpm dlx @elloraui/cli add`.

[0.1.0]: https://github.com/shivamx64/elloraui/releases/tag/v0.1.0

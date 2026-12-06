# Changelog

All notable changes to the ElloraUI repository are recorded here. Package
changelogs live next to each package.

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

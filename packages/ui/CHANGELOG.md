# Changelog

All notable changes to `@elloraui/ui` are recorded here. The format follows
[Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and the project
uses [Semantic Versioning](https://semver.org/).

## [0.2.0] — 2026-12-13

### Added

- A Cards family: `Card`, `TiltCard`, `SpotlightCard`, `ImageCard`,
  `FeatureCard`, `GlassCard`, `ProfileCard`, `StatsCard` and `ProductCard`.
- `CardContent` with `CardBody` as a deprecated alias.
- Dependency-free pointer interactions for `TiltCard` and `SpotlightCard`,
  with touch and `prefers-reduced-motion` fallbacks.
- Shared card media classes for consistent image frames and hover zoom.
- `StatsCard` trend indicators using the semantic success and danger tokens.

### Changed

- `Card` is now documented and grouped under Cards instead of Layout.
- Card surfaces use the shared neutral tokens in both themes, with no
  blue-tinted dark backgrounds.

### Fixed

- Image Card and Product Card aspect-ratio and hover-zoom classes.
- Image Card and Product Card footer action padding.
- Feature Card custom children composition.

[0.2.0]: https://github.com/shivamx64/elloraui/releases/tag/v0.2.0

## [0.1.0] — 2026-12-06

### Added

- ESM and CommonJS entry points with matching TypeScript declarations.
- A single `styles.css` containing design tokens, theme mapping, typography,
  animations and utilities.
- 35 exported components covering actions, forms, navigation, feedback, data
  display, layout and overlays.
- Light and dark token sets with `color-scheme` handling.
- Reduced-motion support in animated primitives.
- `Toast` and `ToastViewport` with controlled visibility, variants, optional
  auto-dismiss and an accessible viewport region.
- Package-level tests for Button, Input, Textarea, Checkbox, Switch, Badge,
  Avatar, Separator, Tabs and Toast.

### Notes

- React 19 is the supported peer dependency.
- Tailwind CSS v4 is required; the stylesheet uses `@theme inline` and
  `@source`.
- The copy-and-own CLI (`@elloraui/cli`) ships the same component source.

[0.1.0]: https://github.com/shivamx64/elloraui/releases/tag/v0.1.0

# Changelog

All notable changes to `@elloraui/ui` are recorded here. The format follows
[Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and the project
uses [Semantic Versioning](https://semver.org/).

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

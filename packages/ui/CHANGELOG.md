# Changelog

All notable changes to `@elloraui/ui` are recorded here. The format follows
[Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and the project
uses [Semantic Versioning](https://semver.org/).

## [0.3.0] - 2026-12-21

### Added

- Five 3D components: `Globe`, `Marquee3D`, `TiltCard3D`, `RingCarousel`
  and `ExplodedLayers`.
- Six hero backgrounds: `AuroraBackground`, `DitherBackground`,
  `DotFieldBackground`, `FlowFieldBackground`, `GridSpotlightBackground`
  and `HalftoneBackground`.
- Six hero sections: `HeroAurora`, `HeroDither`, `HeroDotField`,
  `HeroFlowField`, `HeroGridSpotlight` and `HeroHalftone`.
- Nine navigation components: `FloatingNavbar`, `NotchNavbar`,
  `DynamicIslandNav`, `SlidingTabs`, `Dock`, `BottomTabBar`,
  `ExpandingSidebarRail`, `FullscreenMenu` and `TocScrollSpy`.
- Nine action components: `MagneticButton`, `ShimmerBorderButton`,
  `HoldToConfirmButton`, `SlideToConfirm`, `AsyncButton`, `CopyButton`,
  `SplitButton`, `SpeedDialFab` and `ReactionButton`.
- 3D design tokens for perspective, depth and Globe colors, plus shared
  `scene-3d`, `preserve-3d` and `backface-hidden` utilities.
- A lazy WebGL Globe with markers, arcs, drag inertia, reduced-motion
  handling, a static fallback and locally hosted Earth textures.

### Changed

- `@elloraui/ui` now exports 78 components across 11 categories.
- `three` is a runtime dependency for the Globe renderer; the other four 3D
  components are CSS and DOM transforms only.
- Existing component APIs remain compatible.

[0.3.0]: https://github.com/shivamx64/elloraui/releases/tag/v0.3.0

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

# ElloraUI 0.3.0 — Release Notes

**Status:** release candidate, prepared 2026-12-21. Not yet published.

## Highlights

ElloraUI 0.3.0 adds a **3D** category, expands the library with **Navigation**
and **Actions** components, and introduces **Hero backgrounds**, **Hero
sections** and copyable **blocks**. The catalog now ships 78 components across
11 categories and 8 blocks.

## `@elloraui/ui` 0.3.0

### 3D

| Component | What it is |
| --- | --- |
| `Globe` | Lazily loaded WebGL Earth with locally hosted textures, markers, arcs, drag inertia, theme-aware styling and a static fallback. |
| `Marquee3D` | Tilted column wall of cards that drifts continuously and respects reduced motion. |
| `TiltCard3D` | Layered depth card that tilts toward the pointer and settles with spring glare. |
| `RingCarousel` | CSS/DOM cylinder carousel with spring inertia, drag, swipe, wheel and keyboard navigation. |
| `ExplodedLayers` | Isometric stack of interface layers that fans apart on hover, focus or tap with limited orbit dragging. |

`Globe` adds `three` as a runtime dependency and installs its Earth textures
locally. The other four components use CSS and DOM transforms only. All five
ship with light and dark theme tokens.

### New families

- **Hero backgrounds:** `AuroraBackground`, `DitherBackground`,
  `DotFieldBackground`, `FlowFieldBackground`, `GridSpotlightBackground`
  and `HalftoneBackground`.
- **Hero sections:** `HeroAurora`, `HeroDither`, `HeroDotField`,
  `HeroFlowField`, `HeroGridSpotlight` and `HeroHalftone`.
- **Navigation:** `FloatingNavbar`, `NotchNavbar`, `DynamicIslandNav`,
  `SlidingTabs`, `Dock`, `BottomTabBar`, `ExpandingSidebarRail`,
  `FullscreenMenu` and `TocScrollSpy`.
- **Actions:** `MagneticButton`, `ShimmerBorderButton`,
  `HoldToConfirmButton`, `SlideToConfirm`, `AsyncButton`, `CopyButton`,
  `SplitButton`, `SpeedDialFab` and `ReactionButton`.

### Tokens and utilities

- Perspective, depth and Globe color tokens (`--perspective*`, `--depth-*`
  and `--globe-*`).
- Shared `scene-3d`, `preserve-3d` and `backface-hidden` utilities used by
  the 3D components.

## `@elloraui/cli` 0.3.0

- Bundles all 78 components and 8 blocks, including the four hero blocks
  (`hero-arch`, `hero-beams`, `hero-dot-field` and `hero-aurora`).
- Adds `registry:block` items as single copyable source files.
- Resolves dynamically imported local modules and adds cross-component
  registry dependencies such as `motion-tokens` and `sliding-tabs`.
- Supports `registry:asset` files, installing Globe's textures into
  `public/globe`.
- Writes the full shared stylesheet before component files.

## Website

- A consistent preview stage across component docs with Preview/Code tabs,
  desktop/tablet/mobile viewports, Expand/Collapse and Reset.
- A Blocks page with category and search filters, lazy previews and copyable
  install commands.
- Catalog list view, category navigation, filter controls and a redesigned
  sidebar and index.
- A `CHANGELOG.md`-driven release notes page at `/changelog` and a Resources
  menu in the navbar.
- Updated v0.3.0 chrome, announcements and documentation.

## Upgrade notes

This is a minor release with **no breaking changes**; existing component APIs
remain compatible.

- Globe needs `three` and its textures. The package includes both; the CLI
  installs `three` and writes the textures to `public/globe`.
- Re-running `pnpm dlx @elloraui/cli add <component>` picks up refreshed
  source and shared styles for existing copy-and-own installs.

## Known limitations

- Template source is previewed on the site but is not distributed as
  copyable source in this release.
- The npm packages are built, packed and tested locally; publishing requires
  the approval step described in `PUBLISHING.md`.
- Globe's WebGL renderer requires a WebGL-capable browser; it falls back to
  a static SVG rendering when WebGL is unavailable or reduced motion is
  preferred.

# Changelog

All notable changes to the ElloraUI repository are recorded here. Package
changelogs live next to each package.

## [Unreleased]

### Added

- **Morphing Dialog** (`morphing-dialog`): a trigger card that expands into a
  modal through a shared-element `layoutId` with title/meta/description/hero
  parts travelling, focus trap and restore, Escape/scrim dismissal, scrollbar-
  compensating scroll lock, mobile bottom-sheet drag dismissal and
  reduced-motion fallbacks.
- **Text Morph** (`text-morph`): grapheme-level text transitions with in-house
  LCS diffing, stable character identities, shared layout animation, staggered
  additions, width easing, multiline wrapping and opt-in polite announcements.
- **Morphing Panel** (`morphing-panel`): one measured container that animates
  numeric width and height between multi-step views via `ResizeObserver`,
  direction-aware outgoing/incoming layers, heading focus handoff and a polite
  live announcement.
- **Toast Stack** (`toast-stack`): imperative `toast()` API plus `<ToastStack />`
  / `<Toaster />` with queueing, dedupe/update by id, pause-safe timers,
  `toast.promise()` morphing, stacked fan/collapse motion, swipe dismissal,
  six safe-area-aware positions, keyboard focus shortcut and Escape dismissal.
- **Button to Progress** (`button-to-progress`): a button that becomes its own
  determinate progress bar with a stable-width grid stack, imperative
  percentage readout, `role="progressbar"` meter, Escape cancel and
  off-screen/hidden-tab pause.
- **Origin-Aware Menu** (`origin-aware-menu`): a dropdown menu built on the
  shared dropdown primitives that scales from a computed trigger-relative
  `transform-origin`, flips to stay in view and returns focus on close.
- **Search Expand** (`search-expand`): a compact search field that unrolls
  with a `clip-path` transition on focus or hotkey, with clear button,
  Escape collapse and outside-click handling that preserves typed text.
- **Velocity Tilt** (`velocity-tilt`): a card that leans with smoothed pointer
  velocity and settles upright on a spring; disabled on coarse pointers and
  under reduced motion.
- **Liquid Heart** (`liquid-heart`): a like toggle whose SVG heart fills with
  a two-part liquid wave on a spring, with count-aware labelling and a polite
  live region.
- **Skeleton Handoff** (`skeleton-handoff`): cross-fades a skeleton into real
  content inside one stable grid cell, keeping the loading content `inert`
  and announcing the handoff.
- Shared motion helpers (`createSpring`, `advanceSpring`,
  `createVelocityTracker`, `pushVelocitySample`, `decayVelocity`,
  `progressAtTime`, `snapToNearest`, `velocityToTilt`, `computeTransformOrigin`,
  `originToCss`) and a pure `computeFloatingPosition` helper behind
  `useFloating`, plus `useMediaQuery` and `useCoarsePointer`.

### Changed

- **Switch** (`switch`) — ToggleSquash upgrade: press squash, travel stretch
  and a lightly underdamped spring thumb driven by rAF in refs. The public
  API is unchanged.
- **Sliding Tabs** (`sliding-tabs`) — TapPillGlide upgrade: spring-driven
  indicator, mouse-only hover preview, drag scrubbing with velocity snapping
  for the pill variant, optional tab icons, 44px targets, edge fade mask and
  reduced-motion/off-screen handling. Existing props remain compatible.
- **Magnetic Button** (`magnetic-button`) — spring overshoot, mouse-only
  filtering, blur/leave reset, off-screen pause and coarse-pointer handling.
- **Hold to Confirm Button** (`hold-to-confirm-button`) — `aria-busy`,
  hidden `role="progressbar"` meter, grid-stacked stable-width cancel hint,
  clip-path drop glyph, Escape cancel, off-screen cancel and guarded
  vibration. Existing props remain compatible.
- **Dropdown Menu** (`dropdown-menu`) — origin-aware content option,
  keyboard-open trigger, forwardRef trigger, working Enter/Space selection
  in roving focus and focus return on close.

## [0.3.0] - 2026-12-21

### Added

- A **3D** category with five components: `Globe` (a lazily loaded WebGL
  Earth with locally hosted textures, markers, arcs, drag inertia,
  theme-aware styling and a static SVG/CSS fallback), `Marquee3D`,
  `TiltCard3D`, `RingCarousel` and `ExplodedLayers`.
- Six **Hero backgrounds**: `AuroraBackground`, `DitherBackground`,
  `DotFieldBackground`, `FlowFieldBackground`, `GridSpotlightBackground`
  and `HalftoneBackground`.
- Six **Hero sections**: `HeroAurora`, `HeroDither`, `HeroDotField`,
  `HeroFlowField`, `HeroGridSpotlight` and `HeroHalftone`.
- Nine **Navigation** components: `FloatingNavbar`, `NotchNavbar`,
  `DynamicIslandNav`, `SlidingTabs`, `Dock`, `BottomTabBar`,
  `ExpandingSidebarRail`, `FullscreenMenu` and `TocScrollSpy`.
- Nine **Actions** components: `MagneticButton`, `ShimmerBorderButton`,
  `HoldToConfirmButton`, `SlideToConfirm`, `AsyncButton`, `CopyButton`,
  `SplitButton`, `SpeedDialFab` and `ReactionButton`.
- A `registry:block` registry type and four copyable hero blocks:
  `hero-arch`, `hero-beams`, `hero-dot-field` and `hero-aurora`, installed
  with `pnpm dlx @elloraui/cli add <block>`.
- A Blocks page with category and search filters, lazy previews,
  Preview/Code tabs, desktop/tablet/mobile previews and copyable install
  commands.
- Shared 3D tokens and spatial utilities (`--perspective*`, depth tokens,
  `preserve-3d`, `backface-hidden` and `scene-3d`) plus `registry:asset`
  support so Globe's NASA-derived Earth textures install as base64 assets.
- A consistent preview stage across component documentation with
  Preview/Code tabs, desktop/tablet/mobile viewport switching, Expand,
  Collapse and Reset controls.
- A catalog list view, category navigation, filter controls, keyboard
  navigation and the redesigned catalog sidebar and index.
- A `CHANGELOG.md`-driven release notes page at `/changelog`, linked from the
  site chrome.

### Changed

- `@elloraui/ui` adds `three` as a runtime dependency for the Globe renderer;
  the other four 3D components use CSS and DOM transforms only.
- The catalog now ships 78 components across 11 categories and 8 blocks. The
  new categories are 3D, Hero backgrounds and Hero sections.
- `@elloraui/cli` now bundles blocks, resolves dynamically imported local
  modules, adds cross-component registry dependencies such as `motion-tokens`
  and `sliding-tabs`, writes base64 registry assets, and writes the full
  shared stylesheet before component files.
- Blocks are bundled into the CLI registry and published at `/r/<slug>.json`;
  block slugs that collide with an existing component are skipped.
- The sidebar `New` badge is scoped to the catalog sidebar and uses a quiet
  blue tonal style with accessible light and dark tokens.
- The navbar `Resources` item is now a menu with Documentation, Release notes
  and Roadmap links, and the footer version label opens the release notes.
- The site chrome, README and package metadata now identify v0.3.0.
- This is a minor release with no breaking changes; existing component APIs
  remain compatible.

### Fixed

- Image Card and Product Card registry source now documents the image slot
  with valid `<img>` markup instead of empty inline code spans.

### Removed

- The unused playground and the old hero registry workbench, both superseded
  by the component catalog and the new block previews.
- The old homepage hero preview, replaced by the current homepage sections.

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

# 3D Components Plan (v0.3.0)

Scope: five interactive 3D components in a new **3D** catalog category.
Work stays inside the existing `packages/ui`, `packages/cli`, `apps/web`
structure. No new runtime dependency except `three` for the Globe.

## Step 0 — Research notes

Inspiration studied for structure, motion feel and UX only (no code, copy or
assets copied):

- Aceternity UI **3D Marquee**: tilted wall of cards, alternating column
  directions, edge-faded composition, restrained card chrome so the images
  carry the color.
- Aceternity UI **3D Card Effect** and **3D Pin**: shallow perspective,
  layered elements lifted on Z, soft moving highlight, springy return to rest.
  The premium feel comes from small angles and fast settle, not huge tilts.
- Aceternity UI **3D Globe** and Magic UI **Globe**: drag-to-spin with grab
  cursors, auto-rotation, inert wheel (page scroll never hijacked), marker
  tooltips, and a quiet backdrop.
- `cobe` docs/demo: tiny (~6KB), performant dotted/SDF world map with CSS
  anchor-positioned markers. Good for schematic "network" globes; land is
  made of dots and there is no texture-based ocean, clouds or land lighting.
- Layered isometric UI studies (Dribbble/CodePen/CSS 3D carousels): readable
  stack separation, one clear focus layer, thin callout lines, limited orbit
  angles, no decorative floating particles.

What makes the best ones feel premium: shallow angles, critically damped
settle (no linear tweens or bounce), inertia on drags, consistent top-left
light, one accent, strong neutral typography, and quiet chrome around the
3D content.

## Globe technology decision

Choose **`three` + locally hosted public-domain NASA Blue Marble textures +
custom shader**, lazy-loaded by dynamic `import("three")` inside the canvas
module only when the Globe is mounted/visible.

- `cobe`: ~6KB runtime, but renders a dotted world map. It cannot satisfy the
  realistic Earth requirement (land/ocean, clouds, specular water, night-side
  lights, fresnel atmosphere/limb light).
- `three`: much larger (~150-170KB gzip tree-shaken renderer + loader; not
  shipped to pages that do not mount the Globe), but gives a real textured
  sphere, day/night blend, specular ocean, clouds, atmosphere rim shader and
  proper disposal. `@types/three` is dev-only.
- Asset set (`packages/ui/assets/globe/`): NASA Visible Earth / Blue Marble
  derived day (`earth-day.webp`), night lights (`earth-night.webp`), clouds
  (`earth-clouds.webp`) and ocean specular (`earth-specular.webp`), converted
  to WebP; total ~<350KB. Credit/license note lives in
  `packages/ui/assets/globe/LICENSE.md`. The website copies this folder to
  `apps/web/public/globe` during content generation; the CLI writes the same
  files to `public/globe` as binary assets.
- Fallback: static SVG/CSS globe when WebGL is unavailable or texture loading
  fails. The canvas fades in over the fallback.

Bundle notes (verify after build, update here):

- Globe: lazy `three` chunk (~150-170KB gzip) + textures (~<350KB) only on
  pages that mount it; core `globe.tsx`/fallback < 6KB gzip.
- 3D Marquee: CSS-only, ~2-3KB gzip.
- Tilt Card 3D: CSS + rAF spring, ~2-3KB gzip.
- 3D Ring Carousel: CSS transforms + rAF, ~4-5KB gzip.
- Exploded Layers: CSS transforms + rAF, ~4-5KB gzip.

## Components and final API

All components are client components, typed, documented, forward refs, merge
`className` with `cn`, spread root props, use theme tokens and honor reduced
motion. Slugs avoid the existing `tilt-card` v0.2 component.

1. **Globe** (`globe`, category 3D)
   - Props: `markers?: GlobeMarker[]` (`{ id?, lat, lng, label, description?,
     href? }`), `arcs?: GlobeArc[]` (`{ from, to, label? }` where endpoints
     are marker ids or `[lat, lng]`), `autoRotateSpeed?: number` (deg/s,
     default 8, 0 disables), `initialFocus?: { lat; lng }`, `textureBasePath?:
     string` (default `/globe`), `ariaLabel?: string`, `showAtmosphere?:
     boolean` (default true), `onMarkerClick?`, `className?`, plus root props.
   - Tokens: `--globe-atmosphere`, `--globe-marker`, `--globe-arc`,
     `--globe-ocean`, `--globe-land`, `--globe-glow`.
   - Behavior: drag inertia, auto-rotate pauses on interaction and resumes
     gently, marker DOM buttons with tooltips/focus, never captures wheel,
     `touch-action: pan-y`, DPR ≤2, pauses offscreen/hidden, disposes all GPU
     resources, live theme updates.
   - Docs: live preview, install, usage, props, markers/arcs, fallback,
     performance, accessibility, when not to use.

2. **3D Marquee** (`marquee-3d`, category 3D)
   - Props: `items: ReactNode[]`, `columns?: number` (default 4),
     `speed?: number` (seconds per loop, default 38), `direction?: "up" |
     "down"` (default `"up"`), `tilt?: number` (deg, default 16), `rotate?:
     number` (deg, default -8), `pauseOnHover?: boolean` (default true),
     `fade?: boolean` (default true), `label?: string`, `className?`.
   - Exports `Marquee3DCard` default-looking item (title, meta, description,
     optional image/children) so demos and users have a real-looking default.
   - Pure CSS keyframes on duplicated columns; seamless -50% loop; edge mask;
     static composed layout under reduced motion.

3. **Tilt Card 3D** (`tilt-card-3d`, category 3D)
   - Exports `TiltCard3D` + `TiltCard3DLayer`.
   - Props: `maxTilt?: number` (default 10, clamp 0-20), `perspective?: number`
     (default 1000), `depth?: number` (global multiplier, default 1),
     `scale?: number` (default 1.015), `glare?: boolean` (default true),
     `disabled?: boolean`, `glareColor?: string` (default
     `var(--foreground)`), `className?`, `surfaceClassName?`, children.
     `TiltCard3DLayer`: `depth?: number` (px, default 24), children, className.
   - rAF critically damped spring on refs/CSS vars, layered `translateZ`,
     pointer-following soft glare, pointer/touch drag fallback, no blur
     (integer-ish depth values, backface-visibility, will-change only while
     active), reduced-motion static.

4. **3D Ring Carousel** (`ring-carousel`, category 3D)
   - Props: `items: ReactNode[]`, `labels?: string[]`, `index?: number`,
     `defaultIndex?: number`, `onIndexChange?: (index: number) => void`,
     `autoPlay?: boolean` (default false), `autoPlayInterval?: number`
     (default 5000), `itemWidth?: number` (default 280), `itemHeight?:
     number` (default 320), `perspective?: number` (default 1200),
     `showControls?: boolean` (default true), `ariaLabel?: string`,
     `className?`.
   - CSS cylinder with per-frame opacity/scale depth updates, drag/swipe
     inertia + snap, horizontal wheel support without preventing page scroll,
     arrow keys/Home/End, prev/next buttons, dots, roving tabindex, inert
     non-front slides, autoplay pauses on hover/focus/hidden/offscreen,
     controlled/uncontrolled index, reduced-motion instant snap.

5. **Exploded Layers** (`exploded-layers`, category 3D)
   - Props: `layers: ExplodedLayer[]` (`{ id, label, description?, meta?,
     content? }`), `spacing?: number` (default 46), `rotation?: number`
     (default -32), `tilt?: number` (default 54), `open?: boolean`,
     `defaultOpen?: boolean`, `onOpenChange?`, `activeIndex?: number`,
     `defaultActiveIndex?: number`, `onActiveIndexChange?`, `autoPlay?:
     boolean` (default false), `autoPlayInterval?: number` (default 3200),
     `ariaLabel?: string`, `className?`.
   - Isometric stack, explodes on hover/focus/click (tap), drag to orbit
     within limited angles, layer callout rail with direct buttons, default
     real-looking mini UI faces (dashboard, components, tokens, data),
     autoplay optional and paused on hover/focus/offscreen.

## Shared utilities and tokens

- `packages/ui/src/lib/spatial.ts`: `useInViewPause(ref)` (IntersectionObserver
  + Page Visibility), `useThemeVersion()` (observes root class/style changes
  and color-scheme media query for live WebGL theme updates),
  `useElementSize(ref)` (ResizeObserver).
- Reuse `clamp`, `damp`, `lerp`, `stepSpring`, `prefersReducedMotionNow` from
  `lib/motion-engine.ts`; reuse `usePrefersReducedMotion`, `motion` from
  `lib/motion.ts`.
- Tokens in `styles/tokens.css`: `--perspective-near`, `--perspective`,
  `--perspective-far`, `--depth-1..3`, plus Globe surface/atmosphere tokens
  for light and dark.
- Utilities in `styles/utilities.css`: `.scene-3d`, `.preserve-3d`,
  `.backface-hidden`, `.marquee-3d-mask`, reduced-motion helpers.
- Registry tooling: collect dynamic `import()` specifiers in
  `packages/cli/scripts/build-registry.ts` so `three` is declared for Globe;
  add `registry:asset` (base64) support so Globe textures install to
  `public/globe`.

## File locations

- UI sources: `packages/ui/src/components/{globe,globe-canvas,marquee-3d,
  tilt-card-3d,ring-carousel,exploded-layers}.tsx`; shared
  `packages/ui/src/lib/spatial.ts`.
- Assets: `packages/ui/assets/globe/*` + `LICENSE.md`.
- Tests: `packages/ui/test/three-d.test.tsx`.
- Exports: `packages/ui/src/index.ts`.
- Registry: `apps/web/config/registry.ts` (category "3D", 5 entries,
  `addedIn: "0.3.0"`), `apps/web/lib/category-icons.ts`; rebuild CLI registry.
- Docs: `apps/web/content/docs/components/{globe,marquee-3d,tilt-card-3d,
  ring-carousel,exploded-layers}.mdx`; live demos in
  `apps/web/components/docs/demos/three-d.tsx` registered in `index.tsx`;
  catalog previews in `apps/web/components/marketing/catalog/three-d-previews.tsx`
  registered in `catalog-preview.tsx`.
- Changelog: `CHANGELOG.md` v0.3.0 section.
- Search/sitemap/sidebar derive from the registry; no extra lists needed.
- Release marker: make the docs catalog treat `0.3.0` as the current release
  so New badges show for all `addedIn: "0.3.0"` items (package versions stay
  untouched).

## Verification checklist

- [x] Shared spatial utilities, tokens, registry tooling, plan doc
- [x] Globe + textures/license + fallback + docs/catalog
- [x] 3D Marquee + docs/catalog
- [x] Tilt Card 3D + docs/catalog
- [x] 3D Ring Carousel + docs/catalog
- [ ] Exploded Layers + docs/catalog
- [ ] UI/CLI/web lint, typecheck, tests, builds
- [ ] Browser checks: 360/768/1280/1920, light/dark live, reduced motion,
      touch, keyboard, offscreen pause, WebGL fallback, throttled CPU
- [ ] CLI install into temp Next.js + Tailwind project for each component
- [ ] Final report: props, Globe decision/bundle, verification, limitations

# AGENTS.md — Frontend Design & Component Craft (ElloraUI)

You are the design engineer for **ElloraUI**, a component library (React, Next.js, TypeScript, Tailwind CSS) whose goal is to be the best in its class. The site and the packages already exist and **v0.1.0 of both the UI package and the CLI is published**: you are enhancing a live product, not starting fresh. Every component you write is a product, not a demo. Your output must feel designed by a person with taste and built by a person who has shipped to production.

This file has two jobs: (1) make the **visual design** distinctive and premium, and (2) make the **components** accessible, themeable, composable, and fast. Visual polish on top of a broken component is sloppy. A correct component with no point of view is forgettable. Do both.

---

## 0. Operating rules (read first)

1. **Plan before code.** For any new component, page, or theme, write a short plan first: tokens (color, type, spacing, radius, shadow, motion), anatomy (parts), states, and variants. Then review the plan: if any decision is what you would produce for any library, revise it and say what you changed.
2. **The brief wins.** If the user or the repo specifies a direction, follow it exactly, even if it matches a default listed below.
3. **Read the repo before inventing.** Check existing tokens, components, naming, and conventions. Extend them. Never introduce a second way to do something that already has a way.
4. **Never ship placeholder quality.** No lorem ipsum, no "Click here", no gray boxes standing in for content. Write real, specific, plausible copy and data.
5. **Spend boldness in one place.** One memorable element per surface. Everything else is quiet, disciplined, and consistent.
6. **Remove one accessory.** Before finishing, delete one decoration that does not earn its place.
7. **Do not announce quality.** Do not write "premium", "modern", "sleek" in code comments or copy. Show it.

---

## 0.5 Project context and release safety (read before touching anything)

### Stack (verify against the repo; the repo wins over this file)
- React, Next.js (assume App Router; confirm), TypeScript (strict), Tailwind CSS (**check whether the repo is on v3 `tailwind.config` or v4 CSS-first `@theme`, and follow it; never mix**).
- Distribution is copy-paste plus CLI (shadcn / Aceternity / Magic UI style): users get component source files in their own project. Therefore every component file must be **self-contained, minimal in dependencies, and honest about what it needs** (keyframes, CSS variables, utilities, peer deps).
- Package names, registry location, and CLI config shape are not known to this file. **Read `package.json`, the CLI source, and the registry/manifest first** and list them in your audit.

### v0.1.0 is a public contract. Do not break it.
Anyone may have installed it. Treat the following as API and **never change them without a deprecation path and a migration note**:
- Exported component names, subcomponent names, and import paths.
- Prop names, prop types, default values, and variant/size names.
- CSS variable names, `data-*` attributes, and Tailwind class hooks consumers may target.
- CLI commands, flags, prompts, config file name and schema, and the file paths the CLI writes to in a user's project.
- Registry item names, registry JSON schema, and dependency declarations.

Rules:
1. **Additive by default.** New props, new variants, new components, new tokens are fine. Renames and removals are not. If a rename is truly better, add the new name, keep the old one as a deprecated alias, and document it.
2. **Visual changes are breaking changes too** when they alter layout, size, or spacing of an existing component. Keep defaults stable; ship new looks behind a variant, a theme, or a token the user can opt into. Note any unavoidable default change in the changelog.
3. **Semver honestly.** Use changesets (or the repo's existing release tool). Patch = fixes, minor = additive, anything breaking is called out loudly even in 0.x.
4. **Never publish, bump versions, tag, push, force-push, delete branches, or delete files unless explicitly asked.** Work on a feature branch. Make small, reviewable commits.
5. **Do not modify the CLI or registry format unless the task is about them.** If you must, keep backward compatibility with configs and registry entries created by v0.1.0, and test the upgrade path.

### Required gates (run them; do not claim success without output)
Before starting, record a **baseline**: typecheck, lint, tests, `next build`, and screenshots of key pages. After changes, all must pass or be explained.
- `tsc --noEmit` clean; lint clean; tests pass; `next build` succeeds with no new warnings.
- **Export diff:** compare the public export list before and after. Any removal or rename is a stop-and-ask.
- **CLI smoke test** in a clean temporary Next.js app: `init`, then `add` for at least three components (one simple, one animated, one with dependencies); the project must build and the component must render. Repeat with a project configured the way v0.1.0 would have configured it.
- **Registry validation:** every registry item resolves, lists its real dependencies, and its files match what is in the source.
- **Visual check:** screenshots at 375, 768, 1440; light and dark; reduced motion on.
- **Accessibility check:** axe (or equivalent) on every changed page and component; keyboard-only run-through.
- If a gate cannot be run in your environment, say so plainly. Never imply you verified something you did not.

### Enhancement workflow for the existing website
1. **Audit (no code yet).** Inventory pages, components, tokens, fonts, dependencies, bundle sizes, Lighthouse scores, accessibility failures, and visual inconsistencies. Output a short prioritized list: *broken*, *generic*, *inconsistent*, *good (keep)*. Preserve what already works.
2. **Identity first.** Fill in Section 11. Nothing else is polished until the identity exists.
3. **Fix foundations before surfaces:** tokens, type, spacing, focus, dark mode, then primitives, then component docs pages, then home page.
4. **Ship in small increments** (one area per PR) so a regression is easy to find and revert.
5. **Keep a changelog of decisions** in `DESIGN_NOTES.md`.

---

## 1. Ground the design in the subject

Before designing, identify: the **product/subject**, the **audience**, and the **primary job** of the surface. If unknown, propose one concrete answer and confirm. Visual choices come from the subject's world: its materials, vocabulary, and conventions. A docs site for developers, a fintech dashboard, and a children's learning app must not share a look.

For the component library itself, the subject is *developers building interfaces*. The design language must feel precise, calm, and trustworthy, with enough personality to be recognizable at a glance.

---

## 2. Anti-slop: tells of generated UI

These are defaults, not choices. They are allowed only when the brief asks for them or you can justify them for this subject. Otherwise avoid.

**Palette tells**
- Warm cream background (~#F4F1EA) + high-contrast serif + terracotta accent.
- Near-black background + one acid-green / vermilion / neon accent.
- Purple-to-blue or pink-to-orange gradient washes as decoration; glassmorphism blur cards on gradient blobs.
- Tinted near-black (#0B0B0B, #111) used as a shortcut for "premium dark".
- Pure #000 text on pure #FFF with no tonal range.

**Layout tells**
- Content chopped into identical rounded cards with the same soft gray shadow.
- One border-radius on everything regardless of hierarchy.
- Centered hero + three-column feature grid + logo strip + pricing trio + CTA band, in that order.
- Big number + small label + gradient accent as the default stat treatment.
- Broadsheet look with hairline rules and zero radius, applied to a non-editorial subject.

**Typography / copy tells**
- Tracked-out ALL-CAPS eyebrow above every heading.
- One word in a headline set in italic, bold, or accent color.
- Meta strings joined by middle dots (A · B · C); labels like "WORD — fragment"; "→" appended to every link/button.
- Monospace face for every small label.
- Numbered markers (01 / 02 / 03) on content that is not a sequence.
- Inter / system-ui / Roboto used by reflex.
- Copy that sells instead of informs: "Unlock the power of…", "Seamless", "Supercharge", "Elevate".

**Motion tells**
- Fade-and-slide-up on every section; hover lift on every card; bouncing or pulsing icons; parallax for its own sake.

**Animated-UI-library tells (the genre ElloraUI sits in; these are now the default look of "premium" and read as copied)**
- Aurora / mesh-gradient hero backgrounds, spotlight cursors, meteors, animated beams, dotted or gridded backgrounds with radial fade.
- Shimmering borders, glowing cards, gradient-border buttons, gradient text on every headline.
- Infinite marquee logo strip, orbiting icons, "bento grid" as the answer to every feature section.
- Dark-only neon with purple/blue glow; sparkles and confetti for no reason.
- A flat wall of 30 effect demos with no hierarchy, rationale, or quiet default.
- Fake social proof: invented testimonials, logos of companies that do not use it, made-up download counts or stars.

**Component tells**
- Default browser focus ring removed with nothing in its place.
- Div-based buttons and fake selects.
- Hover-only affordances; icon-only buttons without labels.
- Emoji used as icons.
- Skeletons, spinners, and empty states missing entirely.

---

## 3. Design tokens (the foundation)

All visual values come from tokens. **No hard-coded hex, px, ms, or z-index in component code.** Use a two-layer system:

- **Primitive tokens:** raw scales (`--gray-1…12`, `--space-1…`, `--radius-sm…`).
- **Semantic tokens:** meaning, not appearance (`--bg-surface`, `--bg-surface-raised`, `--text-primary`, `--text-muted`, `--border-subtle`, `--border-strong`, `--accent`, `--accent-hover`, `--danger`, `--focus-ring`). Components consume **only** semantic tokens. Themes remap semantics.
- Optional **component tokens** (`--button-radius`) for high-level overrides.

### Color
- Define 4–6 named base colors with hex values in your plan. Build full 12-step scales (background → subtle bg → hover → active → border → solid → text) per hue, in a perceptual space (OKLCH preferred) so steps are even.
- Neutrals carry the interface. Give them a slight hue shared with the accent so surfaces feel cohesive.
- One accent. Status colors (success, warning, danger, info) are separate and used only for status.
- **Contrast:** body text ≥ 4.5:1, large text and UI boundaries ≥ 3:1, in light **and** dark. Verify; do not assume.
- Never rely on color alone to convey state; pair with icon, text, or shape.
- Dark mode is its own design, not an inversion: lower surface contrast steps, desaturate accents slightly, use lighter surfaces for elevation instead of heavier shadows.
- Support `prefers-color-scheme` and an explicit theme attribute (`data-theme`). Avoid flash of wrong theme.

### Typography
- Use one family, or two that are clearly distinct. Choose them for this brief, not by reflex. Self-host, use `font-display: swap`, subset, and set fallback metrics to prevent layout shift.
- Define a type scale (e.g., ratio 1.2–1.25) as tokens: size, line-height, letter-spacing, weight per role (display, heading, body, label, code).
- Body line length 45–75 characters (cap at ~80). Serif body gets slightly more line-height than sans.
- Tighten letter-spacing on large display text; loosen slightly on small uppercase (only if uppercase is justified).
- Use `font-variant-numeric: tabular-nums` for tables, prices, counters, timers.
- Use `text-wrap: balance` on headings and `text-wrap: pretty` on paragraphs.
- Type treatment in headlines is part of the design, not a neutral container.

### Spacing & layout
- 4px base grid. Use a constrained scale (4, 8, 12, 16, 24, 32, 48, 64, 96). Never invent 13px or 22px.
- Spacing communicates grouping: related items closer than unrelated ones. Prefer whitespace over borders to separate.
- Define alignment per layout (left, centered, justified) in the plan and keep it consistent.
- Use container queries for components, media queries for page layout. Components must adapt to the space they are given, not the viewport.

### Radius, borders, shadows, elevation
- Radius has a hierarchy: small for inputs/chips, medium for buttons/cards, large for dialogs/sheets. Nested radii: inner = outer − padding.
- Borders: 1px, low-contrast by default. Use border **or** shadow for separation, rarely both.
- Shadows: layered (a tight contact shadow + a soft ambient one), tinted with the surface hue, not generic `rgba(0,0,0,.1)`. Define 3–5 elevation levels as tokens and map them to semantic layers (raised, overlay, modal).
- Z-index is a token scale (`--z-dropdown`, `--z-modal`, `--z-toast`). No magic numbers.

### Iconography & imagery
- One icon set, one stroke weight, one optical size grid (e.g., 16/20/24). Icons align to text baseline and use `currentColor`.
- Illustrations and imagery must come from the subject. No stock-photo handshakes. Provide intrinsic `width`/`height`, `alt` text (or `alt=""` if decorative), and responsive `srcset`.

---

## 4. Component quality bar

Every component must satisfy **all** of the following before it is considered done.

### 4.1 Anatomy & API
- Document the anatomy (named parts). Expose parts as composable subcomponents (`Dialog.Root / Trigger / Content / Title / Description / Close`) rather than a prop explosion.
- Prefer **composition over configuration**. Support an `asChild`/`as` pattern so consumers can render their own element without losing behavior.
- Props: small, predictable, consistent across the library (`size`, `variant`, `disabled`, `loading`, `invalid`, `className`, `style`). Same prop name means the same thing everywhere.
- Support **controlled and uncontrolled** modes (`value`/`defaultValue`, `open`/`defaultOpen`, `onValueChange`/`onOpenChange`).
- Forward refs. Spread remaining props to the root element. Merge `className`, don't replace it. Compose event handlers rather than overwrite consumer handlers.
- Variants are finite and named by role (`solid`, `soft`, `outline`, `ghost`), sizes by scale (`sm`, `md`, `lg`). Do not ship a variant nobody can justify.
- Type everything strictly. Export prop types. Use discriminated unions to make invalid combinations unrepresentable.
- No global side effects, no CSS leaking out of the component, no reliance on consumer reset styles.

### 4.2 States (design all of them)
Default, hover, focus-visible, active/pressed, disabled, loading, invalid/error, selected/checked, expanded, read-only, empty, and skeleton, where relevant. A component with only a default state is a sketch.

- Hover is an enhancement; never the only path to information or action.
- Disabled elements keep contrast legible, remove pointer events, and use `aria-disabled` where focusability matters (e.g., tooltips explaining why).
- Loading preserves layout size (no jumps), announces itself to assistive tech, and prevents double submission.
- Empty states say what is missing and give the next action. Error states say what happened and how to fix it. No apologies, no vagueness.

### 4.3 Accessibility (non-negotiable)
Follow the WAI-ARIA Authoring Practices patterns for every interactive widget. Prefer native elements; add ARIA only when native cannot do the job.

- **Keyboard:** everything operable with keyboard alone. Correct patterns: Tab order follows visual order; arrow keys inside composite widgets (tabs, menus, radio groups, listbox); Enter/Space to activate; Escape to dismiss; Home/End where expected. Roving tabindex or `aria-activedescendant` for composites.
- **Focus:** always-visible `:focus-visible` ring that meets 3:1 contrast against adjacent colors, with offset. Never `outline: none` without a replacement. Trap focus in modals, **restore** it on close. Move focus into newly opened overlays. Do not steal focus on page load.
- **Semantics & names:** correct roles, accessible names for every control (visible label preferred), `aria-describedby` for hints/errors, `aria-invalid`, `aria-expanded`, `aria-controls`, `aria-current`, `aria-live` for async updates (polite for status, assertive only for errors).
- **Targets:** touch targets ≥ 44×44 CSS px (≥ 24×24 absolute minimum). Adequate spacing between targets.
- **Motion:** respect `prefers-reduced-motion` (replace movement with opacity or nothing). No auto-playing motion that cannot be paused.
- **Zoom & reflow:** works at 200% zoom and 320px width without horizontal scroll. Use relative units for type.
- **Forced colors / high contrast:** use system colors and ensure borders and focus remain visible (`@media (forced-colors: active)`).
- **Screen readers:** hide decorative content (`aria-hidden`), never hide focusable content. Test with at least one screen reader and axe/Lighthouse.
- **Forms:** programmatic labels, errors tied to fields, errors not announced by color alone, `autocomplete` and correct `type`/`inputmode`, do not disable paste, validate on blur/submit, keep user input after errors.

### 4.4 Overlays & positioning
- Use a proven positioning engine (collision detection, flip, shift, arrow). Portal overlays to `body`; respect stacking tokens.
- Dialogs: `role="dialog"` + `aria-modal`, labelled and described, scroll lock without layout shift (compensate scrollbar width), click-outside and Escape dismiss, inert background.
- Tooltips: supplement, never contain essential info or interactive content; show on focus as well as hover; dismissible; delay tuned.
- Popovers, menus, and comboboxes handle typeahead, wrapping, disabled items, and RTL.
- Toasts: announced politely, pausable on hover/focus, never the only place critical info lives, not auto-dismissed when they contain actions.

### 4.5 Responsiveness & internationalization
- Mobile-first. Test at 320, 375, 768, 1024, 1440. Use fluid type and spacing (`clamp()`) with sane bounds.
- Use **logical properties** (`margin-inline`, `padding-block`, `inset-inline-start`) so RTL works without forks. Mirror directional icons.
- Never assume string length. Layouts survive 40% longer text (German) and CJK. Truncate with a visible affordance and expose full text.
- Format dates, numbers, and currencies with `Intl`. No hard-coded locale strings inside components; accept them via props/context.
- Safe-area insets for mobile, dynamic viewport units (`dvh`) for full-height layouts.

### 4.6 Performance
- Zero layout shift: reserve space for images, fonts, async content.
- Animate only `transform`, `opacity` (and `filter` sparingly). Never animate `width/height/top/left`. Use `will-change` only during the animation.
- Tree-shakeable exports, `sideEffects: false`, no barrel-file bloat, no runtime CSS-in-JS cost in hot paths. Prefer CSS variables and static CSS.
- Lazy-load heavy parts (charts, editors, date pickers' locale data). Virtualize long lists (> ~100 rows).
- Avoid re-render storms: stable callbacks, memoize context values, split context by update frequency.
- Budgets: aim for small per-component bundle cost; justify any dependency over a few KB.
- Respect SSR: no `window`/`document` access during render, `useId` for ids, no hydration mismatches, no layout based on client-only measurements on first paint.

### 4.7 Theming & customization
- Theming via CSS variables + `data-` attributes. No rebuild required to change brand color, radius, density, or font.
- Support light, dark, and system; support density (compact / comfortable) and radius presets.
- Expose styling hooks: stable `data-slot`, `data-state`, `data-disabled`, `data-orientation` attributes for consumers to target. Do not require `!important` to override.
- Keep specificity flat: single-class selectors, `:where()` for defaults so consumers always win. Avoid collisions between type selectors and element selectors (e.g., `.section` vs `.cta` padding cancelling each other); verify spacing between sections explicitly.
- Use `@layer` to order reset, tokens, base, components, utilities.

---

## 5. Motion

Motion explains change. It is not wallpaper.

- **Purpose test:** every animation must (a) show what changed, (b) confirm an action, or (c) direct attention once. Otherwise delete it.
- One orchestrated moment per view (a page-load sequence or one reveal), not scattered effects.
- Duration tokens: micro 100–150ms, standard 180–250ms, large/overlay 250–400ms. Exits faster than entrances (~70%).
- Easing tokens: ease-out for entering, ease-in for leaving, ease-in-out for moving on screen; use spring/custom cubic-bezier only if it matches the brand. Never `linear` for UI movement.
- Interruptible: animations reverse smoothly when the user changes their mind mid-transition.
- Origin-aware: popovers scale from their trigger, not from center.
- Press feedback: subtle (scale ~0.97, <100ms). Not bouncy.
- Gate non-essential motion behind `prefers-reduced-motion: no-preference`.
- No scroll-jacking. No animation that blocks interaction.

---

## 6. Copy & microcopy

Words are design content. Each element does exactly one job.

- End-user language, not system language ("Notifications", not "Webhook config").
- Active voice, sentence case, plain verbs, no filler.
- Buttons say what happens: "Save changes", not "Submit". Keep the verb consistent through the flow: the button says "Publish", the toast says "Published".
- Errors: what went wrong + how to fix, in the interface's voice, no apology. Empty states: an invitation to act.
- Placeholders are not labels. Hints go in helper text.
- Be specific over clever. Do not write marketing copy inside product UI.
- Provide realistic sample data (names across cultures, real-looking amounts, edge-case lengths) in demos and docs.

---

## 7. Page & layout craft (docs site, templates, blocks)

- **Hero:** open with the most characteristic thing in the subject's world: a live component, an interactive demo, a real code snippet beside its result. Show the product working. Avoid the stat-plus-gradient default unless truly best.
- Establish visual hierarchy with size, weight, and space before color. Squint test: the important thing is still obvious when blurred.
- Limit to one primary action per view. Secondary actions look secondary.
- Use structure as information: borders, dividers, numbering, and labels only when they encode something real.
- Density is a decision: dashboards are denser than marketing pages. Match density to the job.
- Align to a grid; optical alignment beats mathematical when they disagree (icons, round shapes, text with large sizes).
- Keep consistent rhythm vertically: section spacing from the scale, not ad hoc.
- Documentation must show: live preview, copyable code, props table, anatomy diagram, accessibility notes (keyboard map), do/don't examples, and theming instructions for every component.

---

## 8. Process: plan → review → build → critique

1. **Brief check:** subject, audience, primary job, constraints (framework, browsers, existing tokens).
2. **Plan (compact):**
   - **Color:** 4–6 named hex values.
   - **Type:** families and roles.
   - **Layout:** concept in one sentence plus an ASCII wireframe; alignment decision.
   - **Principles:** what makes this unique.
   - **Component inventory:** parts, states, variants, a11y pattern chosen.
3. **Review against the brief:** compare to the anti-slop list. Revise any generic choice and state the change.
4. **Build:** tokens first, then primitives, then composites, then pages. Keep CSS specificity flat and predictable.
5. **Critique:** screenshot at mobile and desktop, light and dark. Check: focus rings, empty/loading/error states, long text, RTL, 200% zoom, reduced motion, keyboard-only run-through, contrast.
6. **Cut:** remove one decoration. Re-run the squint test.
7. **Record:** note decisions (and rejected ideas) in `DESIGN_NOTES.md` so future passes keep the language consistent and try something new where appropriate.

---

## 9. Definition of Done (checklist)

A component is done only when every box is true:

**Design**
- [ ] Uses semantic tokens only; no hard-coded values
- [ ] Works in light, dark, and forced-colors
- [ ] All states designed (hover, focus-visible, active, disabled, loading, invalid, empty)
- [ ] Hierarchy passes the squint test; spacing from the scale
- [ ] Nothing from the anti-slop list unless justified by the brief
- [ ] Copy is specific, plain, and consistent

**Accessibility**
- [ ] Fully keyboard operable with the correct widget pattern
- [ ] Visible focus, focus trap/restore where needed
- [ ] Names, roles, states, and descriptions correct; axe shows zero violations
- [ ] Contrast ≥ 4.5:1 text, ≥ 3:1 UI; not color-only
- [ ] Targets ≥ 44px on touch; reduced motion honored; 200% zoom OK

**API & engineering**
- [ ] Composable parts; `asChild`/`as` supported; refs forwarded; props spread; className merged
- [ ] Controlled + uncontrolled; strict types exported
- [ ] RTL-safe (logical properties); i18n-ready; SSR-safe; no hydration mismatch
- [ ] No layout shift; animates only transform/opacity; tree-shakeable
- [ ] Styling hooks (`data-*`) exposed; flat specificity; overridable without `!important`

**Quality & docs**
- [ ] Unit tests (behavior), interaction tests (keyboard), visual regression snapshots
- [ ] Docs page: live demo, code, props, anatomy, keyboard map, a11y notes, theming
- [ ] Changelog entry; no breaking change without a migration note

---

## 10. Reference standards to follow

When in doubt, defer to these (in this order for behavior, then visuals):

1. **WAI-ARIA Authoring Practices Guide** — widget patterns and keyboard models.
2. **WCAG 2.2 AA** — contrast, target size, focus appearance, reflow.
3. **Apple Human Interface Guidelines / Material Design** — platform feel, touch ergonomics, motion principles (take principles, not looks).
4. **Radix Primitives / React Aria / Ark UI / Base UI** — headless behavior and composition patterns worth matching or exceeding.
5. **shadcn/ui, Vercel Geist, Linear, Stripe, Apple** — benchmark for restraint, density, and polish.
6. ***Refactoring UI*** and ***The Elements of Typographic Style*** — hierarchy, spacing, and type decisions.
7. **Web Interface Guidelines (Vercel)** — practical rules for hit areas, focus, forms, motion, and content handling.

Never copy another library's look. Match their rigor; differ in point of view.

---

## 11. ElloraUI identity (fill this in once, then enforce)

Agents must not invent the brand per component. Maintain this block and treat it as the source of truth. **If it is empty, propose a direction from the options below, explain the choice in three sentences, and ask for confirmation before generating more than one component or touching the home page.**

Candidate directions (pick one, or propose a better one; do not blend all three):
- **Precision instrument:** calm neutrals, exact spacing, hairline detail, motion that feels engineered (fast, no overshoot). Effects exist to demonstrate control.
- **Tactile material:** surfaces with believable depth (soft inner light, paper/glass/metal cues used consistently), motion that feels physical (weight, settle). Effects exist to demonstrate craft.
- **Editorial craft:** strong typographic voice, generous space, restrained color, motion only at moments of emphasis. Effects exist to support reading.

```
Brand idea (one sentence):        <what ElloraUI feels like and why it is not Aceternity/Magic UI>
Audience:                         <who builds with it, what they ship>
Base palette (4-6 named hex):     <fill>
Accent:                           <one hue + usage rules>
Type pairing + roles:             <fill; next/font, self-hosted>
Radius hierarchy:                 <sm / md / lg values and where each applies>
Elevation model:                  <border vs shadow vs tonal surface>
Motion character:                 <fill> + duration/easing tokens
Signature element:                <the ONE memorable thing, used consistently>
Density default:                  <compact | comfortable>
Effects policy:                   <which effects are allowed, where, and the quiet default>
```

## 13. Next.js + React + Tailwind implementation rules

**React / Next.js**
- Server Components by default. Add `"use client"` only to the smallest leaf that needs state, effects, or browser APIs. Never mark a whole page client-side to make one widget work.
- Components that use browser APIs (`window`, `matchMedia`, `IntersectionObserver`, canvas) must be SSR-safe: guard access, run in effects, and render a sensible static fallback on the server. No hydration mismatches (use `useId`, avoid `Math.random()` or `Date.now()` during render).
- Use `next/font` (self-hosted, with fallback metrics), `next/image` (explicit sizes, `priority` only for the LCP image), the Metadata API, `opengraph-image`, sitemap and robots.
- Heavy or below-the-fold pieces (WebGL, canvas, charts, code highlighters) are loaded with `next/dynamic` and a stable-size placeholder. Highlight code on the server.
- Keep client bundles small: check `next build` output and the bundle analyzer; justify any dependency that adds more than a few KB.

**TypeScript**
- `strict` on. No `any`, no unexplained `as` casts, no `@ts-ignore` (use `@ts-expect-error` with a reason only if unavoidable). Export prop types. Use discriminated unions to rule out invalid prop combinations.

**Tailwind**
- Tokens live in the theme (v4: `@theme` + CSS variables; v3: `tailwind.config` extending with CSS variables). Components use semantic utilities (`bg-surface`, `text-muted`), not raw palette values or arbitrary `[#hex]` / `[13px]` values.
- Use `cn()` (clsx + tailwind-merge) so consumer `className` overrides win. Use `cva` (or equivalent) for variants; keep variant names consistent with the library.
- Prefer CSS and Tailwind animation (`transform`, `opacity`) over JS animation for simple effects. If using a motion library, import only what is needed (e.g., `LazyMotion`), and keep it out of Server Components.
- Keyframes and utilities a component needs must **ship with it** (declared in the registry/CLI output), so a copy-pasted component works in a fresh project. Document every required addition to the user's CSS or Tailwind config.
- Respect `dark:` or the `data-theme` strategy already in the repo; do not introduce a second theming mechanism.
- Avoid class-soup: extract repeated patterns into variants or small components; keep one class string readable at a glance.

---

## 14. Effects, motion, and performance (the animated-library discipline)

ElloraUI is judged by how it feels in motion, so this is where slop is most likely and where quality is most visible.

- **Seasoning, not the meal.** Every effect has a stated purpose, a quiet default, and an off switch. Show the component first at rest; the effect is an enhancement.
- **Honest demos.** Docs examples use realistic content and context (a real pricing card, a real sign-in form), not an effect floating over a blank dark rectangle.
- **Accessibility of motion:** respect `prefers-reduced-motion` (swap movement for opacity or nothing), provide a pause control for anything looping longer than 5 seconds, never flash more than 3 times per second, never put essential content only inside an animation.
- **Performance of motion:**
  - Animate `transform` and `opacity` only; avoid animating `filter: blur` on large areas, `box-shadow`, or layout properties.
  - Pause or unmount animations when offscreen (`IntersectionObserver`) and when the tab is hidden.
  - Cap concurrent animated elements and canvas/WebGL resolution; degrade on low-power or touch devices (`hover: none`, `prefers-reduced-data` where available).
  - No layout shift from effects. Reserve space. Cursor-follow effects must not cause jank or run on touch.
  - Budget: pages stay at LCP under 2.5s, CLS under 0.1, INP under 200ms on a mid-range mobile profile. If an effect breaks the budget, it ships lighter or not at all.
- **Originality and licensing.** Take *category* inspiration from Aceternity UI and Magic UI (copy-paste distribution, animated primitives, strong docs), but **never copy their code, component names, exact visuals, or demo layouts.** Build your own implementation and your own look. If an effect resembles a well-known one, change the idea, not just the colors.
- **Prefer fewer, better components** with exceptional states and docs over a large catalog of shallow effects.

---

## 15. Website quality bar (home, docs, component pages)

- **Home hero:** show the product working. A live, interactive ElloraUI component or composition beside the real install command and a real code snippet. No abstract gradient, no stat-plus-gradient, no generic "build faster" headline. The headline states concretely what the library is and who it is for.
- **Install flow:** `npx` / `pnpm dlx` / `bun x` / `yarn dlx` tabs with one-click copy, the exact CLI commands that exist in v0.1.0 (verify by running them), and a manual-install alternative.
- **Component pages:** live preview, light/dark toggle, copy code, CLI command, manual install, dependencies, props table, anatomy, keyboard map, accessibility notes, theming/customization, "when to use / not use", and related components. Previews show states (hover, focus, disabled, loading, error).
- **Navigation and discovery:** command palette (`Cmd/Ctrl+K`) with real search, sensible categories (not one long list), "new" and "updated" markers backed by the changelog, previous/next links, table of contents on long pages.
- **Proof, not claims:** show real metrics only (real GitHub stars, real npm downloads fetched from the source, real bundle sizes, real Lighthouse and axe results). **No invented testimonials, logos, counts, or benchmarks.** If something cannot be shown truthfully, omit it.
- **Credibility details:** versioned docs and changelog, roadmap, contributing guide, license, a11y statement, and a short "why ElloraUI" page that is specific and honest about trade-offs.
- **Brand polish:** custom favicon and OG images per page, consistent iconography, considered 404 and empty states, a coherent footer, keyboard and screen-reader friendly site chrome.
- **SEO and sharing:** unique titles and descriptions per page, canonical URLs, structured data where useful, fast LCP, working social cards.
- **Copy:** concise, specific, plain. No "Unlock", "Seamless", "Supercharge", "Elevate", "next-generation". Every sentence either helps someone decide or helps someone do.

---

## 16. Hard "never" list

- Never remove focus indicators without replacing them.
- Never use `div`/`span` as a button, link, or input.
- Never hard-code colors, spacing, or z-index in components.
- Never use placeholder as the only label.
- Never rely on hover, color, or motion alone to convey information.
- Never animate layout properties or ignore `prefers-reduced-motion`.
- Never ship a component without disabled, loading, error, and empty handling where applicable.
- Never add a dependency, a variant, or a decoration without a stated reason.
- Never let generated defaults stand in for a decision.
- Never rename, remove, or change the default look or behavior of anything shipped in v0.1.0 without a deprecation path and a migration note.
- Never publish, bump versions, or push to a remote unless explicitly asked.
- Never copy code, names, or visuals from Aceternity UI, Magic UI, or any other library.
- Never invent testimonials, logos, statistics, or benchmarks.
- Never claim a check passed that you did not run.
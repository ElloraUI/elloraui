# elloraUI: Website and Docs Polish (AGENTS.md)

elloraUI is a published open-source React component library (about 35 components; `@elloraui/ui`
and the CLI are already on npm). Your job is to make its **marketing website and docs look and feel
like a finished, funded product**, matching the look and polish of **Magic UI** (magicui.design) and
**Aceternity UI** (ui.aceternity.com).

Standard: a stranger lands on the site and believes it is made by a real design-engineering team.
Clarity, hierarchy and polish first. Decoration last.

**There is NO brand color. NO saffron, amber, orange or gold theme.** The site is neutral
black / white / gray like Magic UI and Aceternity.

---

## 0. HOW TO WORK

- Do **only the phase I name** (e.g. "Execute Phase 3"). Never jump ahead or merge phases.
- **Read before you write.** Open every file you plan to change. Never overwrite a file from memory.
  Never put a file's content into a different file. Confirm the destination path exists first.
- After each phase run: `typecheck`, `lint`, `build`. Fix every error. If you see strange runtime or
  "undefined export" errors, stop the dev server, `rm -rf apps/web/.next`, restart, and re-test before
  changing code.
- **Visual QA loop (mandatory):** run the dev server, screenshot the changed pages at 1440px and 390px
  (Playwright if available), compare against the spec in this file, fix every mismatch BEFORE reporting.
  If you cannot screenshot, say so and list exactly what I should check in the browser.
- Use real content: real component demos, real install commands, real copy. No lorem ipsum, no gray
  placeholder boxes, no empty previews.
- If something is ambiguous, pick the cleaner, more restrained option and note the decision.
- End every phase with: files changed, what to check in the browser, anything unverified.

---

## 1. REPO MAP (real structure)

```
apps/web                      Next.js App Router site (Tailwind v4, Turbopack)
  app/(marketing)/            landing, components index, templates, blocks, changelog, roadmap
  app/docs/[[...slug]]/       docs pages rendered from MDX (content.generated via lib/source.ts)
  components/marketing/       announcement, catalog, craft, cta, docs, hero, installation,
                              playground, showcase, templates, why, shared
  components/docs/            code (code-block, copy), demos, layout (layout/header/sidebar/toc/
                              breadcrumb/pagination), mdx (component-preview, tabs, props-table,
                              callout, steps), navigation (sidebar-group)
  components/navigation/      navbar, footer, command menu
  components/ui/              site-local UI primitives
  config/                     site, navigation, registry, metadata, social, announcement
  lib/                        cn, fonts, highlight (shiki), code-theme, mdx, source, sidebar, motion
packages/ui                   @elloraui/ui (published). Tokens: src/styles/tokens.css, theme.css
packages/cli                  CLI + registry build script
```

Token names already in use (keep them): `background foreground surface raised soft soft-strong code
code-foreground line line-strong muted faint accent accent-foreground success danger`.

---

## 2. HARD CONSTRAINTS

- Do NOT change: registry JSON output (`public/r/*.json`), CLI install URLs, component APIs/props,
  import paths, or the published package exports of `packages/ui` and `packages/cli`.
- Do not edit `packages/ui` unless I explicitly ask. Site-only styling lives in `apps/web`.
- Visual layer only. Reuse existing marketing sections and components before writing new ones.
- Keep the existing logo mark. No heavy new dependencies without telling me why first.

---

## 3. ENGINEERING RULES (lessons from real bugs here)

1. **Tailwind v4 theme utilities:** a CSS variable on `:root` does NOT create a utility. `text-display-md`,
   `text-display-hero`, etc. only exist if declared inside `@theme` (with `--text-*--line-height` and
   `--text-*--letter-spacing`). Same for `--color-*`, `--font-*`. Verify a utility exists before using it.
2. **Server vs client:** `"use client"` only where hooks, events or browser APIs are needed. Never touch
   `window`/`document` during render of a server component; use them only inside event handlers or effects
   in client components.
3. **`useSyncExternalStore`:** `getSnapshot` and `getServerSnapshot` must return stable references
   (module-level constants or cached values), never fresh arrays or objects.
4. **No synchronous `setState` in an effect body.** Set state inside callbacks (observers, handlers) or
   derive data instead.
5. **Imports:** after creating or moving a file, grep for every import of it and fix them. Named exports
   must match exactly.
6. **MDX components:** anything used in `.mdx` must be registered in `lib/mdx.ts` / `getMDXComponents`.
7. **Accessibility:** keyboard operable, visible focus ring, aria labels on icon-only buttons, WCAG AA
   contrast, `prefers-reduced-motion` respected for every animation.
8. **Performance:** lazy-load heavy effects (`next/dynamic`), mount below-the-fold previews on view,
   no layout shift, `next/image` for images, fonts via `next/font`.
9. Commit-sized changes. Don't refactor unrelated code.

---

## 4. DESIGN DIRECTION: Magic UI + Aceternity, neutral

We combine the two references:

| Reference | Take |
|---|---|
| **Magic UI** | Clean white-first layout, huge tight bold headline, bold keywords in subtext, solid black CTA with a soft multi-color glow underneath, tech icon row, showcase carousel, "what people are saying" wall, 3-column docs page with Preview/Code tabs, compact sidebar, Contribute links |
| **Aceternity UI** | Pure dark mode drama: spotlight, beams, grid/dot backgrounds fading into black, glowing and gradient borders, 3D card tilt, parallax, sticky scroll sections, animated hero preview |

The result must feel like those two sites' cousin: same cleanliness, same motion quality, same docs UX.

### Color: neutral only
- Keep the existing monochrome token system (black, white, grays). **Do not add a brand/accent color.**
- Light: white background, near-black text, gray borders (current tokens). Dark: near-black background
  (`#0A0A0B`), white text, subtle gray borders. Both themes equally polished; keep the theme toggle.
- Primary button: solid `foreground` on `background` (black in light, white in dark). Secondary: outline.
- Active states (sidebar item, TOC marker, tabs): `foreground`, or a soft `soft` background. Focus ring:
  `foreground`. Text selection: `foreground` on `background` (existing).
- **Effects only** (glows, beams, spotlights, border beams) may use a soft cool multi-color gradient like
  Magic UI's: blue to violet to pink at low opacity (e.g. `#60a5fa`, `#a78bfa`, `#f472b6`), or plain
  white/gray light in dark mode like Aceternity's spotlight. Never saffron, amber, orange or gold.
  Never use these colors for text, buttons, badges or borders outside of an effect.
- Status colors (`success`, `danger`) only for real status UI.

### Typography
- Geist Sans for UI and headings, Geist Mono for code. No decorative serif, no italic accent word.
- Hero H1: `text-display-hero`, weight 600, tight tracking (-0.045em), two lines max. In dark mode the
  headline may use a subtle white-to-gray vertical gradient (Aceternity style); in light mode solid
  near-black (Magic UI style).
- Section H2: `text-display-lg`; docs page H1: `text-display-md`, weight 600.
- Body 16 to 18px, muted color, `max-w-[60ch]`, line-height 1.7.

### Layout and surfaces
- Container 1200px (docs 1400px), 24px side padding, section padding 120px desktop / 72px mobile, 8pt scale.
- Cards: radius 12 to 16px, 1px `line` border, subtle inner highlight in dark mode, no heavy shadows.
  Hover: 2px lift, brighter border, soft cursor spotlight.
- Every landing section: small eyebrow or pill + large heading + one-line subtext + content.

### Motion (`motion/react`, helpers in `lib/motion.ts`)
- Easing `[0.22, 1, 0.36, 1]`; micro 150 to 200ms, reveals 600 to 800ms.
- Entrance: blur-fade-up (opacity, y 16, blur 8px), 80ms stagger, once, on view.
- Buttons: soft glow or shimmer, press scale 0.98. Hero preview: scroll parallax, 3D tilt max 6deg.
- Marquees: transform-based, pause on hover, edge fade masks.
- **Budget:** max 3 simultaneous ambient animations per viewport. Quality over quantity.

---

## 5. PAGE SPECS

### 5.1 Global shell
- **Announcement bar** (`components/marketing/announcement`, `config/announcement.ts`): slim, one line,
  chevron link, dismissible. Neutral: inverted (`foreground` background with `background` text) or a
  subtle gray gradient. No colored brand bar.
- **Navbar:** existing logo, Components, Templates, Blocks, Guides, Docs, Roadmap; search field with Cmd+K
  badge, GitHub icon (stars count), theme toggle, black "Get started" button. Glass blur on scroll,
  1px bottom border. Mobile: animated sheet menu. Command menu (`command-menu.tsx`) searches docs
  and components.
- **Footer:** large faded wordmark, 4 link columns, socials, "Crafted with care in India".

### 5.2 Landing page `/`
Reuse existing sections in `components/marketing/*`, rebuilding them to this spec:
1. **Hero** (`hero`): pill like Magic UI's "Introducing X >" (neutral, with a slow border beam); H1
   "Components, carved to perfection." (two lines, huge, tight); subtext with bold keywords: "35+ free,
   open-source animated components built with **React**, **TypeScript**, **Tailwind CSS** and **Motion**.";
   CTAs "Browse Components" (solid, soft multi-color glow beneath, like Magic UI) + "Get Started" (outline);
   tech icon row (React, TS, Tailwind, Motion, shadcn); copyable install chip with the real CLI command.
   Background: light mode, clean white with a faint soft gradient wash at the top (Magic UI). Dark mode,
   pure black with an Aceternity-style spotlight, faint grid/dots fading into the dark. Below the CTAs: a
   large browser-frame preview with a LIVE composition of real elloraUI components (`registry-workbench`),
   slightly tilted, scroll parallax, soft glow beneath, fading into the next section.
2. **Showcase** (`showcase`): "Built with elloraUI" carousel with edge fades; clearly marked,
   easy-to-replace entries with real-looking gradient frames.
3. **Why / features bento** (`why`, `craft`): 6 asymmetric cards, each with a LIVE mini-demo (copy-paste
   code, keyboard focus, theme switch, CLI typing, motion loop, TypeScript types). Hover spotlight.
4. **Catalog** (`catalog`): category tabs + grid of live-preview thumbnails + "View all components".
5. **Installation** (`installation`, `install-terminal`): split layout, animated terminal with the real
   commands, npm/pnpm/yarn/bun tabs.
6. **Playground** (`playground`): interactive props playground for one flagship component.
7. **Templates** (`templates`): 3 template cards with hover zoom.
8. **Social proof:** two-row opposite marquee of testimonial cards, plus GitHub stars / npm downloads with
   number tickers. Mark placeholders with `TODO(replace)` comments.
9. **FAQ + Final CTA** (`cta`): accessible accordion; full-width CTA card with install chip.

### 5.3 Components index `/components`
Title, search, category chips with counts, responsive 3-column grid of rounded cards, each a **live
mini-preview** on a neutral canvas with the name below and a "New" badge where relevant. Lazy-mount
previews on view.

### 5.4 Docs page layout (match Magic UI's component page)
- **3 columns:** left sidebar 232px, content max 760px centered, right TOC 200px (shown from `xl`).
  No vertical divider lines, whitespace only. Sticky sidebar and TOC.
- **Sidebar:** small muted section labels (normal case, 12 to 13px), compact rows (about 30px tall),
  active row with soft `soft` background, "New" badge support, hidden scrollbar.
- **Header:** breadcrumb (Docs / Components / Name), large H1, ONE-line description, and on the right a
  "Copy Page" button plus prev/next arrow buttons. No badges above the title.
- **Preview | Code tabs** directly under the description: bordered rounded canvas, faded dot grid,
  replay button top-right, min-height 320px. Code tab: filename header with file icon, copy button, line
  numbers, syntax highlighting.
- **Sections in order:** Installation (CLI / Manual tabs, npm/pnpm/yarn/bun), Usage, Examples (each with
  Preview | Code), Props table, Accessibility notes, Credits.
- **TOC:** "On this page" with a thin rail and a `foreground` active marker; below it a "Contribute" list
  (Report an issue, Request a feature, Star on GitHub).
- **MDX typography:** H2 28 to 32px weight 600 with 56px top margin and a hash-link on hover, H3 20px,
  paragraphs 16px / 1.7, inline code chip, tables and callouts styled consistently, no oversized intro
  paragraph.
- **Code blocks:** use a real Shiki theme with colored syntax (like Magic UI's code view), dark surface
  in both modes, and remove any CSS that forces every token to a single color.
- Every one of the 35 component pages must render without errors in light and dark, with a working
  live preview and a Code tab.

---

## 6. ANTI-PATTERNS (never)

- Any saffron, amber, orange or gold brand color. Any brand accent color at all.
- Cave, temple, arch or stone motifs. Decorative serif fonts. Italic accent words.
- Emoji as icons, rainbow gradients on text or buttons, default Tailwind blue buttons.
- Centered-everything with no hierarchy, tiny low-contrast text, text over busy backgrounds.
- Every card glowing at once, competing hero effects, layout shift on load.
- Gray placeholder rectangles, lorem ipsum, "Your text here", empty or broken previews.
- Real brand logos you do not have rights to; fake testimonials presented as real.
- Creating a utility class without declaring it in `@theme`; `window` in server components.

---

## 7. PHASES

**Phase 0: Audit (read-only).** Report routes, how MDX and previews are generated, what must not break,
all instances of undefined Tailwind utilities (display text sizes etc.), any saffron/amber/brand-color
leftovers, console/runtime errors, and the 10 biggest reasons the site looks amateur versus the
references. Propose the file-level plan.

**Phase 1: Foundation.** `globals.css` (`@theme` for the display type scale; remove any brand/saffron
colors), spacing/container system, restyle `components/ui/*` primitives (solid primary button with a
soft glow variant, badges, inputs, tabs, cards, tooltip). Add a dev-only `/design` page.

**Phase 2: Docs shell.** `docs-layout`, `docs-sidebar` + `sidebar-group`, `docs-page-header`, `docs-toc`,
`docs-breadcrumb`, `docs-pagination` to spec 5.4.

**Phase 3: Docs content.** `component-preview` + `preview-tabs`, `code-block`, `code-theme`/`highlight`
(colored Shiki), `mdx-components` typography, `props-table`, `callout`, `steps`, `tabs`.

**Phase 4: All 35 component pages.** Add Preview | Code tabs, a Usage and Examples section, props tables
and accessibility notes to every component's MDX, fix any broken preview. Verify in both themes.

**Phase 5: Effect primitives.** Reuse or build: Spotlight, BorderBeam, ShimmerButton, GlowCard, GridBackground
(masked), Marquee, NumberTicker, BlurFade, TiltFrame, AnimatedTerminal, CopyChip, AnimatedGradientBorder.
Typed, accessible, reduced-motion safe, shown on a temporary `/playground-dev` page.

**Phase 6: Global shell.** Announcement bar, navbar, command menu, footer to spec 5.1.

**Phase 7: Hero.** Spec 5.2 item 1. Run the visual QA loop at 1440px and 390px, light and dark.

**Phase 8: Landing sections.** Spec 5.2 items 2 to 9, one sub-part at a time with the QA loop after each.

**Phase 9: Components index.** Spec 5.3.

**Phase 10: Polish.** Lenis smooth scroll, scroll progress bar, micro-interactions, custom 404, loading
skeletons, OG images (`next/og`), metadata, sitemap, robots, JSON-LD, favicon, accessibility, responsive
and performance passes. Confirm `public/r` output is unchanged.

**Phase 11: Harsh critic.** Compare the site against magicui.design and ui.aceternity.com. List the 10
weakest points, fix them, and remove any effect that adds noise. Confirm no saffron/amber remains.

---

## 8. DEFINITION OF DONE

- On the first screen a stranger believes this is a funded product's site, on desktop and mobile.
- It sits visually next to Magic UI and Aceternity UI: neutral palette, clean layout, polished motion.
- You can read the page's story by scanning headings in 10 seconds.
- Every section has a live, working demo of a real elloraUI component.
- All 35 component pages render without errors in light and dark; 360 / 768 / 1280 / 1920px are clean.
- Lint, typecheck and build pass. Registry output, CLI URLs and package APIs are unchanged.
- No saffron, amber, orange or gold anywhere.
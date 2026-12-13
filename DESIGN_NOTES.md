# Design notes

## Components catalogue

The `/components` page is generated from `apps/web/config/registry.ts`. Adding an
entry there adds a sidebar row, a card, and a search result. No second list is
maintained.

### Decisions

- **One active live preview.** Cards show a committed poster at rest. The real
  component mounts on hover or keyboard focus, and only while the card is on
  screen. A second card takes over immediately. Posters remain under
  `prefers-reduced-motion: reduce` and on devices without hover.
- **Posters are screenshots, not demos.** `apps/web/scripts/generate-posters.mjs`
  captures 360×225 logical pixels at 2× from the dev-only
  `/components/poster/[slug]` route. Overlay components show their closed
  trigger; the docs page is where they open.
- **The “New” badge is release-based.** `ComponentEntry.addedIn` is optional and
  ignored by the CLI registry builder. Because 0.1.0 shipped the whole catalogue,
  nothing is marked new at 0.1.0. A component added in 0.2.0 gets
  `addedIn: "0.2.0"` and the badge appears automatically.
- **No decorative system.** Category icons appear only in the sidebar. Cards
  have one border, no shadow, no lift, and no arrow. The preview plate is the
  only visual event.
- **Density.** The desktop sidebar is 216px, the reading column is flexible, and
  the rail is 192px at `xl`. The grid is 3 columns at `xl`, 2 at `sm`–`lg`, and 1
  below `sm`. The rail is hidden below `xl`; below `lg` the sidebar becomes a
  native `<dialog>` drawer with 44px rows.
- **Search is synchronous.** The palette searches name, category, description,
  and keywords from the same registry. There is no fake loading spinner; the
  route skeleton and lazy preview cover loading.

### Rejected

- Dot grid, italic accent headline, gradient underline, glow, and stat badges
  from the previous catalogue header. None helped someone choose a component.
- A separate hand-written search index or category list. Both would drift from
  the registry.
- Live previews on every card. Thirty-five mounted previews import most of the
  UI package and run motion off screen.
- Marking all 0.1.0 components as “New”. It would make the badge meaningless.

### Regenerating posters

```bash
pnpm --filter web dev
pnpm --filter web posters
```

Run against the dev server (the poster route returns 404 in production). Commit
the files in `apps/web/public/posters/`.

## Component detail pages

- **One shell.** Component docs render at `/components/[slug]` with the same
  catalogue header, category sidebar, install rail and reading width as the
  `/components` grid. The old `/docs/components/*` and `/docs/cards/*` URLs
  redirect permanently, so links do not fork the experience.
- **Catalogue order drives pagination.** Previous/next follows the same
  category-then-name order as the grid, not the content directory. The docs
  sidebar hides catalogue sections, and docs pagination ignores them.
- **Docs remain MDX.** The page body is the existing component MDX, including
  live previews, source tabs, props tables and accessibility notes. Moving the
  route did not create a second documentation source.

## Cards

- **Nine surfaces, one language.** Card owns the surface and padding scale.
  Specialised cards compose it rather than reimplementing borders, shadows or
  tokens. `CardContent` slots do not add horizontal padding, so media can run
  full bleed.
- **No Motion dependency.** Tilt Card and Spotlight Card write pointer
  movement directly to DOM styles through refs. There is no per-frame React
  state, no global provider and no extra runtime. Touch and reduced motion
  keep the static card.
- **Neutral effects.** Spotlight colour defaults to the foreground token;
  glare, halo and borders stay low-contrast. Dark mode uses neutral dark
  surfaces, not blue-tinted glass.
- **Consumer-owned media.** Image Card and Product Card accept any React node
  for the image, so `next/image` stays a consumer choice. The cards supply the
  frame, aspect ratio, clipping and hover zoom through one shared helper.
- **Restrained homepage showcase.** The homepage shows six card types in a
  bento row, not all nine. The catalogue carries the full family; the
  homepage only needs to establish the surface language.

### Rejected

- Importing a motion library just for tilt. CSS transitions and pointer refs
  cover the interaction without growing the package.
- A card-specific image wrapper tied to Next.js. It would break non-Next
  consumers and duplicate image optimisation concerns.
- Using system blue for the spotlight. It would reintroduce the exact
  blue-tinted look the design system avoids.

## Announcement bar

- **One config, versioned dismissal.** `config/announcement.ts` owns the copy,
  badge, link, and `enabled` switch. Its `id` is part of the localStorage key,
  so changing the announcement and bumping the id shows it again to people who
  dismissed the previous one.
- **Rendered with site chrome.** `Navbar` renders the bar above its sticky
  header. Every docs and marketing route already mounts `Navbar`, so no page
  imports the announcement separately, skip links stay first, and the dev-only
  poster route stays chrome-free. The bar scrolls away while the navbar stays
  pinned.
- **No flash for returning visitors.** A small script in the root layout marks
  the document before paint when this announcement is dismissed. CSS hides the
  bar immediately; React then takes over with the same dismissed state. There is
  no hydration mismatch and no layout shift on reload.
- **Storage failure still dismisses.** Dismissal is written to localStorage and
  mirrored in memory for the current session when storage is unavailable.
- **One narrow gradient line.** The v0.2.0 bar uses a blue-to-indigo gradient,
  a monospace version badge and a direct link to the Cards category. It stays
  a single quiet strip above the navbar rather than a second hero, and the
  dismiss control remains a real button with a visible focus ring.

## Brand

- **One mark, live wordmark.** `public/logos` contains only the arch mark. The
  “ElloraUI” wordmark stays live text in `components/brand/logo.tsx`, so it
  remains selectable, crisp, and translatable. The mark swaps from
  `logo-black.svg` to `logo-white.svg` with the `.dark` site theme.
- **Sizes.** The logo ships in `sm` (20px mark), `md` (28px), and `lg` (40px)
  sizes. Navbar and footer use `md`; the loading state uses `lg` with the mark
  alone.
- **Route assets.** `app/icon.svg`, `app/apple-icon.png`, and `app/favicon.ico`
  are generated from the mark. The social card at
  `public/images/og/og-image.png` is a static 1200×630 composition using the
  mark, Geist, and the live product claim.
- **404s share one layout.** `components/layout/route-not-found.tsx` is used by
  both the root and marketing not-found routes. It keeps the mark, a plain
  explanation, and two real next actions.

### Rejected

- Replacing the wordmark with an image. The provided assets contain no wordmark,
  and live text stays sharper and themeable.
- Putting the logo in the command palette, mobile drawer, and sidebars. The
  sticky navbar already carries the brand; repeating it adds noise.
- Using the old `favicon.ico` unchanged. It was a 1024×1024 PNG renamed to
  `.ico` with no light variant.

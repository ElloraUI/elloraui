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

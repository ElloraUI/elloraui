# Redesign progress

Design direction: neutral Magic UI / Aceternity UI. No brand colour anywhere. Existing logo kept.

| Phase | Name | Status |
|---|---|---|
| 0 | Audit | done (AUDIT.md) |
| 1 | Foundation | done |
| 2 | Docs shell | done |
| 3 | Docs content | pending |
| 4 | All 35 component pages | pending |
| 5 | Effect primitives | pending |
| 6 | Global shell | pending |
| 7 | Hero | pending |
| 8 | Landing sections | pending |
| 9 | Components index | pending |
| 10 | Polish | pending |
| 11 | Harsh critic | pending |

## Log

### Phase 0 — Audit
- Read-only audit written to `AUDIT.md`. No source changes.

### Phase 1 — Foundation
- Status: done.
- Files: `app/globals.css`, `lib/motion.ts`, `components/layout/{container,section}/*`, `components/marketing/shared/{section-header,section-badge,section-description,reveal}.tsx`, `components/ui/{button,input,select,tooltip,card,switch,checkbox}.tsx`, `components/docs/layout/docs-toc.tsx`, `app/design/page.tsx`.
- Decisions: removed `--brand` and all saffron references; selection/focus are foreground. Site container is 1200px while the package primitive stays untouched. Display hero is `clamp(3rem, 7.5vw, 6.75rem)` so 390px phones stay legible (48px floor) while desktop reaches 108px. Section rhythm is 72/120px. Kept `framer-motion` instead of adding the `motion` package (same API, already installed); easing updated to the spec. Default theme remains `system` (spec no longer asks for dark-first). `/design` is dev-only and 404s in production.
- Verified: typecheck, lint, build, Playwright at 1440/390 in light/dark for `/design` and `/docs/components/button`; no console errors. No protected path changes, no colour leftovers.
- Unverified: none in this phase.

### Phase 2 — Docs shell
- Status: done.
- Files: `components/docs/layout/{docs-layout,docs-toc,docs-breadcrumb,docs-page-header,docs-pagination,copy-page-button}.tsx`, `components/docs/navigation/sidebar-group.tsx`, `lib/sidebar.ts`.
- Decisions: sidebar labels are 12.5px normal case, rows are 30px, active rows use soft surface. "New" badge is supported in the type/component but no page is falsely marked new (the changelog is still 0.1.0). Breadcrumb no longer links to the non-existent `/docs/components`; that crumb points at the `/components` catalogue. Mobile docs gain a native disclosure listing all groups. The TOC column already reserves its 200px width, so the client-rendered TOC causes no page layout shift; it keeps reading DOM headings to stay in sync with MDX.
- Verified: typecheck, lint, build, Playwright 1440/390 light/dark on `/docs/components/button` and `/docs`; no console errors.
- Unverified: none in this phase.

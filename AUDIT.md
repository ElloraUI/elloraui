# Phase 0 — Read-only audit

Neutral-palette revision. The audit below reflects the current codebase before Phase 1.

## Scope

- Read routes, layouts, marketing sections, docs shell, MDX pipeline, demos, syntax highlighting, tokens and config.
- No source files changed in Phase 0.
- Screenshots attached to the brief were not available in the working context, so this audit compares code against the written spec and the named references.

## 1. Routes

| Route | Notes |
|---|---|
| `/` | Landing: Hero, Why, Playground, Showcase, Templates, Installation, Docs, CTA |
| `/components` | Text catalogue grouped by category |
| `/templates` | Template gallery |
| `/blocks` | Block gallery |
| `/changelog` | Release notes |
| `/roadmap` | Roadmap |
| `/docs` | Defaults to `getting-started/introduction` |
| `/docs/getting-started/{introduction,installation,cli}` | 3 pages |
| `/docs/guides/{theming,dark-mode,animations}` | 3 pages |
| `/docs/templates/{dashboard,saas}` | 2 pages |
| `/docs/components/*` | 35 component pages |
| `/sitemap.xml`, `/robots.txt` | Metadata routes |

43 docs pages, 35 registry entries, 35 matching MDX files, all `href`s correct. No `/design`, `/playground-dev` or OG image route exists.

## 2. MDX and preview generation

1. `apps/web/content/docs/**/*.mdx` is the source.
2. `scripts/generate-content.mjs` strips frontmatter into `apps/web/content.generated/content/` and writes `content.generated/source.ts`.
3. `lib/source.ts` exposes pages, sidebar and neighbours.
4. `app/docs/[[...slug]]/page.tsx` resolves the page, resets the heading slugger, renders `<page.body components={getMDXComponents()} />`.
5. `lib/mdx.ts` maps `pre` to server-rendered Shiki, registers `ComponentPreview`, `PropsTable`, `Callout`, `Steps`, `Tabs`, `demos`, `ui`.
6. Demos are real components in `components/docs/demos/*`; all 68 `<demos.*>` references resolve.
7. `ComponentPreview` accepts optional `code`; with no `code`, only the canvas renders.
8. TOC is client-built from DOM headings via `useSyncExternalStore` + `MutationObserver`.

## 3. Must not break

- `apps/web/public/r/*.json` (byte-identical).
- CLI install URLs and commands.
- `packages/ui` and `packages/cli` exports, APIs, props, import paths.
- Docs URLs derived from MDX file paths.
- MDX component registration and demo export names.
- Generated-content pipeline (`content.generated/` is gitignored).
- typecheck, lint, build.

## 4. Undefined Tailwind utilities

- `components/marketing/shared/section-header.tsx:46` uses `display-lg` / `display-md`; these are not utilities. Should be `text-display-lg` / `text-display-md`. Four landing sections currently render 16px headings.
- All colour/font utilities otherwise resolve.
- `font-serif` did not exist; it is not needed in the neutral direction.

## 5. Runtime and console

No static exception found: all slugs, demo references and MDX registrations resolve. Previous headless check on Button and Input reported no console errors.

Risks:

1. TOC renders `null` until hydration → layout shift at `xl`.
2. Navbar and CommandMenu both bind Cmd/Ctrl+K → double toggle.
3. No reduced-motion handling across hero, terminal, announcement/footer/CTA pings, smooth scroll.
4. No `next/dynamic` anywhere; heavy previews render eagerly.
5. `catalog/catalog-preview.tsx` (688 lines, imports most UI) is unused.
6. `siteConfig.ogImage` points at a missing file.
7. Clean-clone `typecheck` does not run `generate-content.mjs` first.

## 6. Ten biggest amateur gaps (as found)

1. Hero copy and palette were off-identity; no live composition of library components.
2. `display-lg`/`display-md` undefined → broken heading hierarchy.
3. Brand colour was blue/indigo by default, not neutral.
4. Shiki forced monochrome; docs code looked disabled.
5. Preview | Code tabs absent on all 68 previews; 22 pages without Usage, 0 with Examples or Credits; `label` had no preview; `card`/`radio`/`tooltip` lacked accessibility notes.
6. Docs shell close but unrefined: uppercase micro labels, 36px rows, no active marker, TOC pop-in, 15.5px/1.85 body, 24px H2.
7. `/components` was a text list, no search, chips, previews or client routing.
8. Landing narrative incomplete: no Catalog, social proof or FAQ; Showcase/Why/Templates/CTA off-spec.
9. Global shell unpolished: fixed 48px navbar, no star count/sheet menu, footer without large wordmark/socials/India line, `system` default theme.
10. Polish debt: wrong easing, unconditional smooth scroll, missing OG image, sitemap omissions, unstyled 404, duplicate `/docs` canonical.

## 7. File-level plan

- Phase 1: `app/globals.css`, `lib/fonts.ts`, `lib/motion.ts`, `components/marketing/shared/*`, `components/layout/*`, `components/ui/*`, `/design`.
- Phase 2: `components/docs/layout/*`, `lib/sidebar.ts`, `app/docs/layout.tsx`.
- Phase 3: `components/docs/{code,mdx}/*`, `lib/{highlight,code-theme,mdx}.ts`, `app/globals.css`.
- Phase 4: all `content/docs/components/*.mdx`, generator if demo source is needed.
- Phase 5: new `components/effects/*`, `/playground-dev`.
- Phase 6: `components/navigation/*`, `components/marketing/announcement`, `config/{announcement,social}.ts`, providers, layouts.
- Phase 7: `components/marketing/hero/*`, effect tokens in `globals.css`.
- Phase 8: `components/marketing/{showcase,why,craft,catalog,installation,playground,templates,cta}/*`, new social proof + FAQ, landing page composition.
- Phase 9: `app/(marketing)/components/page.tsx`, new component card/preview registry.
- Phase 10: metadata, sitemap, robots, OG image, 404, loading, a11y/perf passes.
- Phase 11: critic pass, remove noise, confirm no colour leftovers.

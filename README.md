# ElloraUI

Monochrome, accessible React components for Tailwind CSS v4. Use them as a
package, or copy the source into your repository and own every line.

> **Status:** `0.3.0` release candidate. The packages are built, packed and
> tested locally; publishing to npm is a separate, explicit step. See
> [PUBLISHING.md](./PUBLISHING.md).

## Repository

| Path | What it is |
| --- | --- |
| `apps/web` | Next.js marketing site and documentation. |
| `packages/ui` | `@elloraui/ui` — ESM/CJS package, declarations and CSS. |
| `packages/cli` | `@elloraui/cli` — `add`, `list` and `remove` for source installs. |
| `packages/cli/registry` | Registry bundled with the CLI for offline installs. |
| `apps/web/public/r` | The same registry published as JSON by the website. |

## Local development

```bash
pnpm install
pnpm dev          # start the site and package watchers
pnpm build        # build every workspace package
pnpm typecheck    # TypeScript across the workspace
pnpm test         # component, CLI and package tests
pnpm lint         # ESLint
```

The site runs at `http://localhost:3000`.

## Use the package

```bash
pnpm add @elloraui/ui
```

```css
/* app/globals.css */
@import "tailwindcss";
@import "@elloraui/ui/styles.css";
```

```tsx
import { Button } from "@elloraui/ui";

export function Actions() {
  return <Button>Deploy project</Button>;
}
```

The package ships ESM and CommonJS builds, TypeScript declarations and a
single stylesheet. React 19 is a peer dependency; there is no provider and no
proprietary runtime.

## Copy the source

```bash
pnpm dlx @elloraui/cli add button
```

The CLI writes the component, its shared helpers and the token stylesheet
into `components/ui`, installs missing npm dependencies and records hashes in
`.ellora/manifest.json`. Import the tokens once:

```css
@import "../components/ui/ellora/styles/index.css";
```

Read the [CLI documentation](https://elloraui.com/docs/getting-started/cli)
for commands and flags.

## Blocks

Blocks are composed sections that go beyond a single component. The Hero
family ships four animated openings: `hero-arch`, `hero-beams`,
`hero-dot-field` and `hero-aurora`.

```bash
pnpm dlx @elloraui/cli add hero-arch
```

The CLI writes `components/ui/blocks/hero-arch.tsx`. Blocks can be previewed
at [elloraui.com/blocks](https://elloraui.com/blocks) or read in the
[block docs](https://elloraui.com/docs/blocks).

## 3D components

The **3D** category ships `Globe` (a lazy WebGL Earth with markers, arcs and
drag inertia), `Marquee3D`, `TiltCard3D`, `RingCarousel` and `ExplodedLayers`.

```bash
pnpm dlx @elloraui/cli add globe
```

Globe installs `three` and its locally hosted Earth textures into
`public/globe`; the other four components use CSS and DOM transforms only.

## Documentation

- [Introduction](https://elloraui.com/docs/getting-started/introduction)
- [Installation](https://elloraui.com/docs/getting-started/installation)
- [Components](https://elloraui.com/components)
- [Theming](https://elloraui.com/docs/guides/theming)

## Releasing

Versioning, packing and publishing instructions live in
[PUBLISHING.md](./PUBLISHING.md). The full changelog lives in
[CHANGELOG.md](./CHANGELOG.md), the short release summary in
[RELEASE_NOTES.md](./RELEASE_NOTES.md), and the docs website renders the same
changelog at [elloraui.com/changelog](https://elloraui.com/changelog).

## License

MIT © ElloraUI. See [LICENSE](./LICENSE).

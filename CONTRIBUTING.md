# Contributing to ElloraUI

Thanks for taking the time to contribute. This repository is a pnpm
workspace with a Next.js site and two publishable packages.

## Setup

Requirements:

- Node.js 18.18 or newer (Node 24 is used in CI locally)
- pnpm 10

```bash
pnpm install
pnpm dev
```

The site runs at `http://localhost:3000`. The UI package builds in watch
mode through Turbo.

## Structure

```text
apps/web                 Marketing site and docs
packages/ui              @elloraui/ui
packages/cli             @elloraui/cli
packages/cli/registry    Source registry bundled with the CLI
apps/web/public/r        Registry JSON published by the site
```

## Making a change

1. Create a branch from `main`.
2. Keep the existing visual language: monochrome, editorial, technical.
3. Add or update tests when behavior changes.
4. Update the relevant docs page and, if needed, `CHANGELOG.md`.
5. Run the checks below before opening a pull request.

```bash
pnpm typecheck
pnpm test
pnpm lint
pnpm build
```

## Components

- Use semantic HTML and native attributes first.
- Extend the native element props instead of re-inventing them.
- Keep variants in `cva`; do not scatter conditional class strings.
- Use tokens (`bg-surface`, `text-muted`, `border-line`) rather than raw
  colors.
- Every interactive component needs visible focus, keyboard behavior and an
  accessible name.
- Respect `prefers-reduced-motion` for non-trivial animation.

## Documentation

Component pages live in `apps/web/content/docs/components`. Every page needs:

- a frontmatter `title` and `description`
- a live preview
- an installation block with both the package and CLI paths
- usage, variants and accessibility notes
- a props table that matches the implementation

Do not document a prop or command that does not exist. If a command cannot
work yet, leave it out.

## Registry

The CLI registry is generated from `packages/ui/src` by
`packages/cli/scripts/build-registry.ts`. After changing a component, rebuild
it:

```bash
pnpm --filter @elloraui/cli build
```

That writes `packages/cli/registry` and `apps/web/public/r`.

## Tests

- Component tests use Vitest, Testing Library and jsdom.
- CLI tests use `node:test` against the built `dist` output.

```bash
pnpm --filter @elloraui/ui test
pnpm --filter @elloraui/cli test
```

## Commits and releases

- Keep commits focused; explain the why in the body.
- Do not publish, push tags or create GitHub releases without approval.
- Follow [PUBLISHING.md](./PUBLISHING.md) for the release checklist.

## License

By contributing, you agree that your contributions are licensed under the
MIT License.

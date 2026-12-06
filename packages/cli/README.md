# @elloraui/cli

Copy ElloraUI components into your project as source you own.

The CLI resolves a component and its local helpers from a bundled registry,
writes them into your repository, installs missing npm dependencies and
records what it changed so `remove` can be safe.

## Usage

```bash
pnpm dlx @elloraui/cli add button
```

Or install it once:

```bash
pnpm add -D @elloraui/cli
pnpm exec ellora add button
```

## Commands

| Command | What it does |
| --- | --- |
| `ellora add <component...>` | Copy one or more components into your project. |
| `ellora add --all` | Copy every component in the registry. |
| `ellora list` | Show available and installed components. |
| `ellora remove <component...>` | Remove files you have not edited. |
| `ellora --help` | Print usage. |
| `ellora --version` | Print the CLI version. |

## Flags

| Flag | Effect |
| --- | --- |
| `--overwrite` | Replace existing component files. |
| `--force` | Remove files even when they were edited. |
| `--cwd <dir>` | Run against another project directory. |
| `--dir <path>` | Write components somewhere other than `components/ui`. |
| `--registry <path>` | Use a local registry directory or a remote registry URL. |
| `--no-install` | Write files but do not install missing npm dependencies. |
| `--yes` | Skip confirmation prompts. |

## What `add` writes

```text
components/ui/button.tsx
components/ui/spinner.tsx
components/ui/ellora/lib/cn.ts
components/ui/ellora/lib/variants.ts
components/ui/ellora/styles/index.css
.ellora/manifest.json
```

Component files import shared code relatively, so the tree stays portable.
Import the token stylesheet once in your global CSS:

```css
@import "../components/ui/ellora/styles/index.css";
```

Then import components from your own tree:

```tsx
import { Button } from "@/components/ui/button";
```

## Manifest and removal

`.ellora/manifest.json` records every installed file and its SHA-256 hash.

- `remove` deletes unmodified files.
- Edited files are kept unless you pass `--force`.
- Files shared with another installed component are never deleted.

There is intentionally no `update` command. Copied source belongs to you;
re-running `add --overwrite` would discard your edits.

## Registry

The registry is bundled with the CLI, so `add` works offline. Pass
`--registry` to use another directory or URL:

```bash
ellora add button --registry ./public/r
ellora add button --registry https://example.com/r
```

A registry directory contains `registry.json` and one JSON file per
component. The website publishes the same payload under `/r`.

## Requirements

Node.js 18.18 or newer. React 19 and Tailwind CSS v4 for the components.

## License

MIT © ElloraUI. See [LICENSE](./LICENSE).

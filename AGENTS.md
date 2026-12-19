# AGENTS.md: ElloraUI

Guidance for AI coding agents (OpenCode, etc.) working in this repository. Read this fully before making changes.

## 1. Project overview

ElloraUI is a React component library with a documentation/catalog website and a CLI for installing components. The goal is a **distinctive, premium** library. It takes inspiration from Aceternity UI and Magic UI but must have its own identity and must not look like generic AI-generated UI.

- Stack: React, Next.js, TypeScript, Tailwind CSS
- Monorepo: pnpm workspace
- Website / docs / catalog: `apps/web`
- UI package and CLI: published packages (v0.1.0 of both is already released). Find their exact locations and names in `pnpm-workspace.yaml` and each `package.json`; don't guess.

## 2. Ground rules

1. **Do not restructure the repo.** No moving, renaming or reorganizing folders, packages or build config unless explicitly asked. Add new things in a clean, scalable way inside the existing structure.
2. **Follow existing patterns first.** Before adding anything, find 2-3 similar existing components and mirror how they are written, registered, documented, previewed and exposed through the CLI.
3. **Minimal, focused diffs.** Touch only files needed for the task. No drive-by refactors, formatting sweeps or dependency upgrades.
4. **No new dependencies** without a strong reason. Prefer CSS, Tailwind and small in-house utilities. If one is truly needed, say why in the summary.
5. **Never commit secrets** or edit lockfiles by hand. Use `pnpm`, never npm or yarn.
6. **Ask before** destructive actions (deleting files, force-pushing, changing published package versions or the release config).

## 3. Design principles (important)

ElloraUI should feel crafted, calm and confident:

- **Restraint over decoration.** Subtle motion, precise spacing, strong typography, a limited palette with one accent. No gratuitous gradients, glows, sparkles or purple-to-blue defaults.
- **Avoid "AI slop":** generic gradient hero + three feature cards, emoji as icons, overused glassmorphism, lorem-ipsum-looking copy, and inconsistent radius/shadow scales.
- **Typography and spacing are the design.** Use the existing type scale, spacing scale, radius and border tokens. Don't invent one-off values when a token exists.
- **Light and dark mode are both first-class.** Always use theme CSS variables/tokens, never hardcoded hex colors in components (except in demos where explicitly intended).
- **Motion should feel physical:** easing and inertia, no abrupt jumps, and always respect `prefers-reduced-motion`.
- Copy in demos should be realistic, short and well written.

## 4. Component authoring standards

Every component must:

- Be written in **TypeScript** with explicit, exported prop types and JSDoc on every prop (these feed the props table).
- Be **self-contained and copy-paste friendly**: minimal imports, no hidden coupling to the website app.
- Accept `className` and merge it with the shared class-merge helper (`cn` or whatever the repo uses).
- Forward refs and spread remaining props onto the root element when
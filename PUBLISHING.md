# Publishing ElloraUI

This document is the release checklist for `@elloraui/ui` and
`@elloraui/cli`. Do not publish, push tags or create GitHub releases without
explicit approval.

## Prerequisites

- npm account with access to the `@elloraui` scope
- 2FA enabled on the account
- Clean working tree and passing checks
- Node.js 18.18 or newer
- pnpm 10

```bash
npm login
npm whoami
```

Both package names were unclaimed at preparation time. Verify again before
publishing:

```bash
npm view @elloraui/ui version
npm view @elloraui/cli version
```

A `404` means the name is available. If a version exists, stop and choose a
new version rather than overwriting it.

## 1. Verify the workspace

```bash
pnpm install --frozen-lockfile
pnpm typecheck
pnpm test
pnpm build
```

Expected:

- UI tests: 162 passing across 19 files
- CLI tests: 9 passing
- Website tests: 13 passing and production build succeeds

## 2. Inspect the tarballs

```bash
pnpm --filter @elloraui/ui build
pnpm --filter @elloraui/cli build

cd packages/ui
npm pack --dry-run

cd ../cli
npm pack --dry-run
```

The UI tarball must contain:

- `dist/index.js` and `dist/index.cjs`
- `dist/index.d.ts` and `dist/index.d.cts`
- `dist/styles.css`
- `package.json`, `README.md`, `LICENSE`, `CHANGELOG.md`

Source maps are excluded from the published tarball. The CLI tarball must
contain `dist`, `registry`, `README.md`, `LICENSE` and `package.json`.

## 3. Test the packed tarball

```bash
mkdir -p /tmp/ellora-consumer
cd /tmp/ellora-consumer
npm init -y
npm install /path/to/elloraui-ui-0.3.0.tgz react@19 react-dom@19
```

Import both module formats and the stylesheet, then build a small Vite or
Next.js app. The consumer test in this repository was run against the packed
tarball; repeat it if the build configuration changes.

## 4. Publish

Publish the UI package first, then the CLI. Use the `latest` tag.

```bash
cd packages/ui
npm publish --access public --tag latest --otp=<6-digit-code>

cd ../cli
npm publish --access public --tag latest --otp=<6-digit-code>
```

`npm publish` runs `prepublishOnly` only if defined; this repository builds
explicitly in step 2. Do not rely on a stale `dist`.

## 5. Verify the registry

```bash
npm view @elloraui/ui version dist-tags.latest
npm view @elloraui/cli version dist-tags.latest

npm view @elloraui/ui exports files peerDependencies
```

Install into a clean directory:

```bash
mkdir -p /tmp/ellora-published
cd /tmp/ellora-published
npm init -y
npm install @elloraui/ui@0.3.0 react@19 react-dom@19
```

Then run the CLI against a scratch project:

```bash
cd /tmp/ellora-published
pnpm dlx @elloraui/cli add button
```

## 6. Tag and release (approval required)

Only after the packages are live and verified:

```bash
git tag v0.3.0
git push origin v0.3.0
```

Create the GitHub release from `RELEASE_NOTES.md`. Do not push tags or create
releases without approval.

## Rollback

npm does not allow republishing the same version. If a release is broken:

1. Deprecate it:
   ```bash
   npm deprecate @elloraui/ui@0.3.0 "Broken release; use 0.3.1"
   ```
2. Publish a patch version with the fix.
3. Update the changelog and release notes.

Never unpublish a package that consumers may already depend on.

## Versioning

- Patch: bug fixes, documentation-only package changes
- Minor: new components or props, backwards compatible
- Major: breaking prop or behavior changes

Update both `packages/ui/package.json` and `packages/cli/package.json`, plus
`packages/ui/CHANGELOG.md`, the root `CHANGELOG.md` and `RELEASE_NOTES.md`.

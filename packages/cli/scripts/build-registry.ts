/**
 * Build the copy-and-own registry.
 *
 * Every registry item is self-contained: the component source plus every
 * local helper it imports (lib/, primitives/, other components) is bundled
 * into one JSON payload. Import specifiers are rewritten so the files can be
 * written into a consumer's `components/ui` directory without any build step.
 *
 * Outputs:
 *   packages/cli/registry/*.json     (bundled with the CLI)
 *   apps/web/public/r/*.json         (served by the website)
 */

import { createHash } from "node:crypto";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join, relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";

import { registryBlocks } from "../../../apps/web/config/blocks";
import { components } from "../../../apps/web/config/registry";

const here = dirname(fileURLToPath(import.meta.url));
const repoRoot = resolve(here, "../../..");
const uiRoot = join(repoRoot, "packages/ui/src");
const cliRegistryDir = join(repoRoot, "packages/cli/registry");
const webRegistryDir = join(repoRoot, "apps/web/public/r");

const packageJson = JSON.parse(
  readFileSync(join(repoRoot, "packages/ui/package.json"), "utf8")
);

const STYLE_FILES = [
  "tokens.css",
  "theme.css",
  "typography.css",
  "animations.css",
  "button-effects.css",
  "utilities.css",
  "index.css",
] as const;

const styleFiles = STYLE_FILES.map((file) => {
  const source = readFileSync(join(uiRoot, "styles", file), "utf8");

  return {
    path: `components/ui/ellora/styles/${file}`,
    type: "registry:style",
    content: source,
  };
});

function extensionCandidates(base: string): string[] {
  return [
    base,
    `${base}.ts`,
    `${base}.tsx`,
    `${base}/index.ts`,
    `${base}/index.tsx`,
  ];
}

function resolveLocalFile(fromFile: string, specifier: string): string | null {
  const base = resolve(dirname(fromFile), specifier);

  for (const candidate of extensionCandidates(base)) {
    if (existsSync(candidate) && candidate.startsWith(uiRoot)) {
      return candidate;
    }
  }

  return null;
}

function collectImports(source: string): string[] {
  const imports: string[] = [];
  const pattern = /(?:from\s+|import\s*\(\s*)["']([^"']+)["']/g;
  let match: RegExpExecArray | null;

  while ((match = pattern.exec(source)) !== null) {
    imports.push(match[1]);
  }

  return imports;
}

function collectLocalGraph(entry: string): Set<string> {
  const visited = new Set<string>();
  const queue = [entry];

  while (queue.length > 0) {
    const file = queue.pop()!;
    if (visited.has(file)) continue;
    visited.add(file);

    const source = readFileSync(file, "utf8");

    for (const specifier of collectImports(source)) {
      if (!specifier.startsWith(".")) continue;

      const resolved = resolveLocalFile(file, specifier);
      if (resolved && !visited.has(resolved)) {
        queue.push(resolved);
      }
    }
  }

  return visited;
}

function outputPathFor(file: string): string {
  const rel = relative(uiRoot, file).replaceAll("\\", "/");

  if (rel.startsWith("components/")) {
    return `components/ui/${rel.slice("components/".length)}`;
  }

  if (rel.startsWith("primitives/")) {
    return `components/ui/ellora/${rel}`;
  }

  if (rel.startsWith("lib/")) {
    return `components/ui/ellora/${rel}`;
  }

  throw new Error(`Unsupported registry source path: ${rel}`);
}

function rewriteImports(file: string, source: string): string {
  if (!file.includes("/components/")) {
    return source;
  }

  return source
    .replace(/(["'])\.\.\/lib\//g, "$1./ellora/lib/")
    .replace(/(["'])\.\.\/lib(["'])/g, "$1./ellora/lib$2")
    .replace(/(["'])\.\.\/primitives\//g, "$1./ellora/primitives/")
    .replace(/(["'])\.\.\/primitives(["'])/g, "$1./ellora/primitives$2");
}

function packageNameFor(specifier: string): string | null {
  if (specifier.startsWith(".") || specifier.startsWith("/")) return null;
  if (specifier.startsWith("node:")) return null;
  if (specifier === "react" || specifier === "react-dom") return null;

  const parts = specifier.split("/");

  return specifier.startsWith("@") ? parts.slice(0, 2).join("/") : parts[0];
}

function sha256(content: string): string {
  return createHash("sha256").update(content).digest("hex");
}

const slugBySource = new Map(
  components.map((component) => [
    join(uiRoot, "components", `${component.slug}.tsx`),
    component.slug,
  ])
);

const items: Array<Record<string, unknown>> = [];

for (const component of components) {
  const entry = join(uiRoot, "components", `${component.slug}.tsx`);

  if (!existsSync(entry)) {
    console.warn(`[registry] Skipping ${component.slug}: ${entry} not found`);
    continue;
  }

  const graph = collectLocalGraph(entry);
  const dependencies = new Set<string>();
  const registryDependencies = new Set<string>();
  const extraAssets: Record<string, Array<{ source: string; target: string }>> = {
    globe: [
      "earth-day.webp",
      "earth-night.webp",
      "earth-clouds.webp",
      "earth-specular.webp",
      "LICENSE.md",
    ].map((name) => ({
      source: `packages/ui/assets/globe/${name}`,
      target: `public/globe/${name}`,
    })),
  };

  const extraRegistryDependencies: Record<string, string[]> = {
    "floating-navbar": ["sliding-tabs", "motion-tokens"],
    "notch-navbar": ["sliding-tabs", "motion-tokens"],
    "dynamic-island-nav": ["sliding-tabs", "motion-tokens"],
    "switch": ["motion-tokens"],
    "dropdown-menu": ["motion-tokens"],
    "sliding-tabs": ["motion-tokens"],
    "dock": ["motion-tokens"],
    "bottom-tab-bar": ["sliding-tabs", "motion-tokens"],
    "expanding-sidebar-rail": ["motion-tokens"],
    "fullscreen-menu": ["motion-tokens"],
    "toc-scroll-spy": ["motion-tokens"],
    "magnetic-button": ["motion-tokens"],
    "shimmer-border-button": ["motion-tokens"],
    "hold-to-confirm-button": ["motion-tokens"],
    "slide-to-confirm": ["motion-tokens"],
    "async-button": ["motion-tokens"],
    "copy-button": ["motion-tokens"],
    "split-button": ["motion-tokens"],
    "speed-dial-fab": ["motion-tokens"],
    "reaction-button": ["motion-tokens"],
    "button-to-progress": ["motion-tokens"],
    "origin-aware-menu": ["motion-tokens"],
    "search-expand": ["motion-tokens"],
    "velocity-tilt": ["motion-tokens"],
    "liquid-heart": ["motion-tokens"],
    "skeleton-handoff": ["motion-tokens"],
    "morphing-dialog": ["motion-tokens"],
    "text-morph": ["motion-tokens"],
    "morphing-panel": ["motion-tokens"],
    "toast-stack": ["motion-tokens"],
  };

  for (const dependency of extraRegistryDependencies[component.slug] ?? []) {
    registryDependencies.add(dependency);
  }

  const files = [...graph]
    .sort((a, b) => a.localeCompare(b))
    .map((file) => {
      const source = readFileSync(file, "utf8");
      const rewritten = rewriteImports(file, source);

      for (const specifier of collectImports(rewritten)) {
        const dependency = packageNameFor(specifier);
        if (dependency) dependencies.add(dependency);
      }

      const registrySlug = slugBySource.get(file);
      if (registrySlug && registrySlug !== component.slug) {
        registryDependencies.add(registrySlug);
      }

      return {
        path: outputPathFor(file),
        type: registrySlug ? "registry:ui" : "registry:lib",
        content: rewritten,
      };
    });

  const assetFiles = (extraAssets[component.slug] ?? []).map((asset) => ({
    path: asset.target,
    type: "registry:asset",
    encoding: "base64",
    content: readFileSync(join(repoRoot, asset.source)).toString("base64"),
  }));

  const item = {
    $schema: "https://ui.shadcn.com/schema/registry-item.json",
    name: component.slug,
    type: "registry:ui",
    title: component.name,
    description: component.description,
    category: component.category,
    dependencies: [...dependencies].sort(),
    registryDependencies: [...registryDependencies].sort(),
    files: [...files, ...assetFiles],
  };

  items.push({
    name: item.name,
    type: item.type,
    title: item.title,
    description: item.description,
    category: item.category,
    dependencies: item.dependencies,
    registryDependencies: item.registryDependencies,
    files: files.map((file) => file.path),
  });

  writeFileSync(
    join(cliRegistryDir, `${component.slug}.json`),
    `${JSON.stringify(item, null, 2)}\n`
  );
}

// Components win when a block reuses the same slug (for example the
// `hero-dot-field` block now wraps the package `HeroDotField` component).
const componentSlugs = new Set(components.map((component) => component.slug));

// Blocks are composed sections that live in the website. They import from the
// package root, so one file is enough for the CLI to write a working block.
for (const block of registryBlocks) {
  if (componentSlugs.has(block.slug)) {
    console.warn(
      `[registry] Skipping block ${block.slug}: a component with this slug exists`
    );
    continue;
  }

  const source = block.sourcePath
    ? readFileSync(join(repoRoot, "apps/web", block.sourcePath), "utf8")
    : block.code;

  if (!source) {
    console.warn(`[registry] Skipping ${block.slug}: no source found`);
    continue;
  }

  const dependencies = new Set<string>();

  for (const specifier of collectImports(source)) {
    const dependency = packageNameFor(specifier);
    if (dependency) dependencies.add(dependency);
  }

  const path = `components/ui/blocks/${block.slug}.tsx`;

  const item = {
    $schema: "https://ui.shadcn.com/schema/registry-item.json",
    name: block.slug,
    type: "registry:block",
    title: block.name,
    description: block.description,
    category: block.category,
    dependencies: [...dependencies].sort(),
    registryDependencies: [],
    files: [
      {
        path,
        type: "registry:block",
        content: source,
      },
    ],
  };

  items.push({
    name: item.name,
    type: item.type,
    title: item.title,
    description: item.description,
    category: item.category,
    dependencies: item.dependencies,
    registryDependencies: item.registryDependencies,
    files: [path],
  });

  writeFileSync(
    join(cliRegistryDir, `${block.slug}.json`),
    `${JSON.stringify(item, null, 2)}\n`
  );
}

const stylesItem = {
  $schema: "https://ui.shadcn.com/schema/registry-item.json",
  name: "styles",
  type: "registry:style",
  title: "ElloraUI tokens",
  description:
    "Design tokens, Tailwind v4 theme mapping, typography and animation utilities.",
  dependencies: [],
  registryDependencies: [],
  files: styleFiles,
};

writeFileSync(
  join(cliRegistryDir, "styles.json"),
  `${JSON.stringify(stylesItem, null, 2)}\n`
);

const motionTokensItem = {
  $schema: "https://ui.shadcn.com/schema/registry-item.json",
  name: "motion-tokens",
  type: "registry:style",
  title: "Motion tokens",
  description:
    "Physical easing and duration tokens, spring-soft fallback, motion CSS primitives and the shared JS motion helpers.",
  dependencies: [],
  registryDependencies: [],
  files: [
    {
      path: "components/ui/ellora/styles/tokens.css",
      type: "registry:style",
      content: readFileSync(join(uiRoot, "styles/tokens.css"), "utf8"),
    },
    {
      path: "components/ui/ellora/styles/theme.css",
      type: "registry:style",
      content: readFileSync(join(uiRoot, "styles/theme.css"), "utf8"),
    },
    {
      path: "components/ui/ellora/styles/animations.css",
      type: "registry:style",
      content: readFileSync(join(uiRoot, "styles/animations.css"), "utf8"),
    },
    {
      path: "components/ui/ellora/lib/motion.ts",
      type: "registry:lib",
      content: readFileSync(join(uiRoot, "lib/motion.ts"), "utf8"),
    },
  ],
};

writeFileSync(
  join(cliRegistryDir, "motion-tokens.json"),
  `${JSON.stringify(motionTokensItem, null, 2)}\n`
);

items.push({
  name: motionTokensItem.name,
  type: motionTokensItem.type,
  title: motionTokensItem.title,
  description: motionTokensItem.description,
  dependencies: motionTokensItem.dependencies,
  registryDependencies: motionTokensItem.registryDependencies,
  files: motionTokensItem.files.map((file) => file.path),
});

const index = {
  name: "elloraui",
  version: packageJson.version,
  homepage: "https://elloraui.com",
  generatedAt: new Date().toISOString(),
  styles: "styles",
  items,
};

const indexJson = `${JSON.stringify(index, null, 2)}\n`;

writeFileSync(join(cliRegistryDir, "registry.json"), indexJson);

// The website serves the same payload from /r for manual installs.
mkdirSync(webRegistryDir, { recursive: true });
writeFileSync(join(webRegistryDir, "registry.json"), indexJson);

for (const item of items) {
  const name = item.name as string;
  const source = readFileSync(join(cliRegistryDir, `${name}.json`), "utf8");
  writeFileSync(join(webRegistryDir, `${name}.json`), source);
}

writeFileSync(
  join(webRegistryDir, "styles.json"),
  `${JSON.stringify(stylesItem, null, 2)}\n`
);
writeFileSync(
  join(webRegistryDir, "motion-tokens.json"),
  `${JSON.stringify(motionTokensItem, null, 2)}\n`
);

const fileCount = items.reduce(
  (total, item) => total + (item.files as string[]).length,
  0
);

console.log(
  `[registry] ${items.length} items · ${fileCount} files · ` +
    `${styleFiles.length} style files → packages/cli/registry`
);

// A small integrity file makes accidental edits to generated payloads visible.
writeFileSync(
  join(cliRegistryDir, ".checksum"),
  `${sha256(indexJson)}\n`
);

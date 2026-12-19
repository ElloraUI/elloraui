/**
 * Build a single distributable stylesheet.
 *
 * The source styles are split into small files for authoring. Consumers
 * should not need to resolve a tree of CSS imports from node_modules, so the
 * published stylesheet inlines them in cascade order.
 *
 * `@source "./"` tells Tailwind v4 to scan the built JS bundle for the
 * component class names when this file is imported from node_modules.
 */

import { mkdir, readFile, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const root = join(here, "..");

const files = [
  "tokens.css",
  "theme.css",
  "typography.css",
  "animations.css",
  "button-effects.css",
  "utilities.css",
];

const parts = await Promise.all(
  files.map((file) => readFile(join(root, "src/styles", file), "utf8"))
);

const css = `/* ElloraUI styles — generated. Do not edit directly. */
@source "./";

${parts.join("\n\n")}
`;

await mkdir(join(root, "dist"), { recursive: true });
await writeFile(join(root, "dist/styles.css"), css);

// tsup/esbuild strips module-level directives when bundling. The package is
// consumed from React Server Components too, so every entry needs the client
// boundary that the original component files declare.
const clientBanner = '"use client";\n';

for (const file of ["index.js", "index.cjs"]) {
  const path = join(root, "dist", file);
  const source = await readFile(path, "utf8");
  if (!source.startsWith(clientBanner)) {
    await writeFile(path, clientBanner + source);
  }
}

console.log(
  `[ui] dist/styles.css · ${files.length} source files inlined · client entry`
);

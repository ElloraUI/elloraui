// -----------------------------------------------------------------------------
// ElloraUI content generator
//
// Reads the MDX sources in `content/docs` and emits:
//   1. Sanitized MDX files (frontmatter stripped) into `content.generated/`
//   2. A typed module manifest (`content.generated/source.ts`)
//
// This is the seed of the in-house docs engine. Every page, slug, URL and
// neighbor is derived from the generated manifest — no framework dependency.
// -----------------------------------------------------------------------------
import {
  copyFileSync,
  mkdirSync,
  readFileSync,
  readdirSync,
  rmSync,
  writeFileSync,
  existsSync,
} from "node:fs";
import { dirname, join, relative } from "node:path";
import { fileURLToPath } from "node:url";

const appDir = dirname(dirname(fileURLToPath(import.meta.url)));
const contentDir = join(appDir, "content", "docs");
const outputDir = join(appDir, "content.generated");

const extRe = /\.mdx$/;

function collectFiles(dir) {
  const files = [];
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    if (entry.name.startsWith(".")) continue;
    const full = join(dir, entry.name);
    if (entry.isDirectory()) {
      files.push(...collectFiles(full));
    } else if (extRe.test(entry.name)) {
      files.push(full);
    }
  }
  return files;
}

function titleCase(value) {
  return value
    .split("-")
    .map((word) => (word ? word[0].toUpperCase() + word.slice(1) : word))
    .join(" ");
}

function parseFrontmatter(source) {
  const match = source.match(/^---\s*\r?\n([\s\S]*?)\r?\n---[ \t]*(?:\r?\n|$)/);
  if (!match) {
    return { data: {}, content: source };
  }

  const data = {};
  for (const line of match[1].split(/\r?\n/)) {
    const colon = line.indexOf(":");
    if (colon <= 0) continue;
    const key = line.slice(0, colon).trim();
    if (!key) continue;
    let value = line.slice(colon + 1).trim();
    if (
      (value.startsWith('"') && value.endsWith('"')) ||
      (value.startsWith("'") && value.endsWith("'"))
    ) {
      value = value.slice(1, -1);
    }
    data[key] = value;
  }

  return { data, content: source.slice(match[0].length) };
}

// Deterministic top-level ordering: the docs sections in the order we want them
// displayed, with pages within each section sorted alphabetically.
const sectionOrder = ["getting-started", "components", "guides", "blocks", "templates"];

function sortKey(relPath) {
  const segments = relPath.split("/");
  const sectionIndex = sectionOrder.indexOf(segments[0]);
  return [
    sectionIndex === -1 ? Number.MAX_SAFE_INTEGER : sectionIndex,
    segments[0],
    segments.slice(1).join("/"),
  ];
}

function cleanIdentifier(relPath) {
  return relPath.replace(/[^a-zA-Z0-9]+/g, "_").replace(/^_+|_+$/g, "");
}

// -----------------------------------------------------------------------------
// Markdown pipe tables -> JSX
//
// Turbopack cannot serialize remark plugin options, so remark-gfm is not an
// option in next.config.mjs. The docs only need GFM tables, so convert them
// here, before MDX compiles the page. The generated <table>/<thead>/<th>/<td>
// elements are mapped to styled components in `lib/mdx.ts`.
// -----------------------------------------------------------------------------

function escapeCellText(value) {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/\{/g, "&#123;")
    .replace(/\}/g, "&#125;");
}

function renderInline(value) {
  return value
    .split(/(`[^`]+`)/g)
    .map((part) => {
      if (part.startsWith("`") && part.endsWith("`") && part.length > 2) {
        return `<code>${escapeCellText(part.slice(1, -1))}</code>`;
      }

      return escapeCellText(part).replace(
        /\*\*([^*]+)\*\*/g,
        "<strong>$1</strong>"
      );
    })
    .join("");
}

function splitTableRow(line) {
  return line
    .trim()
    .replace(/^\|/, "")
    .replace(/\|$/, "")
    .split("|")
    .map((cell) => cell.trim());
}

function isSeparatorRow(line) {
  if (!line || !line.includes("|")) return false;

  const cells = splitTableRow(line);
  return cells.length > 0 && cells.every((cell) => /^:?-{3,}:?$/.test(cell));
}

function convertTables(source) {
  const lines = source.split(/\r?\n/);
  const output = [];

  for (let index = 0; index < lines.length; index += 1) {
    const line = lines[index];
    const next = lines[index + 1];

    if (
      !/^\s*\|/.test(line) ||
      !next ||
      !isSeparatorRow(next.trim())
    ) {
      output.push(line);
      continue;
    }

    const header = splitTableRow(line);
    const rows = [];
    let cursor = index + 2;

    while (cursor < lines.length && /^\s*\|/.test(lines[cursor])) {
      rows.push(splitTableRow(lines[cursor]));
      cursor += 1;
    }

    const cell = (tag, value) =>
      `        <${tag}>${renderInline(value ?? "")}</${tag}>`;

    output.push(
      "<DocsTable>",
      "  <DocsThead>",
      "    <tr>",
      ...header.map((value) => cell("DocsTh", value)),
      "    </tr>",
      "  </DocsThead>",
      "  <tbody>",
      ...rows.flatMap((row) => [
        "    <tr>",
        ...header.map((_, column) => cell("DocsTd", row[column] ?? "")),
        "    </tr>",
      ]),
      "  </tbody>",
      "</DocsTable>"
    );

    index = cursor - 1;
  }

  return output.join("\n");
}

// Clean previous output so removed source files never linger in the bundle.
if (existsSync(outputDir)) {
  rmSync(outputDir, { recursive: true, force: true });
}

const pages = collectFiles(contentDir).map((filePath) => {
  const relPath = relative(contentDir, filePath).replace(/\.mdx$/, "");
  const { data, content } = parseFrontmatter(readFileSync(filePath, "utf8"));
  const fallbackTitle = titleCase(relPath.split("/").pop() || "Documentation");

  return {
    relPath,
    slug: relPath.split("/"),
    url: `/docs/${relPath}`,
    source: `apps/web/content/docs/${relPath}.mdx`,
    data: {
      title: data.title ? String(data.title) : fallbackTitle,
      description: data.description ? String(data.description) : "",
      category: data.category ? String(data.category) : "",
    },
    content: convertTables(content),
    raw: content.trim(),
  };
});

pages.sort((a, b) => {
  const ka = sortKey(a.relPath);
  const kb = sortKey(b.relPath);
  for (let i = 0; i < ka.length; i++) {
    const diff = ka[i] < kb[i] ? -1 : ka[i] > kb[i] ? 1 : 0;
    if (diff !== 0) return diff;
  }
  return 0;
});

// Copy sanitized MDX so the loader never has to handle YAML frontmatter.
for (const page of pages) {
  const dest = join(outputDir, "content", `${page.relPath}.mdx`);
  mkdirSync(dirname(dest), { recursive: true });
  writeFileSync(dest, page.content);
}

const importLines = pages.map((page) => {
  const variable = `page_${cleanIdentifier(page.relPath)}`;
  return `import * as ${variable} from "@/content.generated/content/${page.relPath}.mdx";`;
});

const pageEntries = pages.map((page) => {
  const variable = `page_${cleanIdentifier(page.relPath)}`;
  return `  {
    slug: ${JSON.stringify(page.slug)},
    url: ${JSON.stringify(page.url)},
    data: ${JSON.stringify(page.data)},
    body: ${variable}.default,
  },`;
});

const manifest = `// -----------------------------------------------------------------------------
// THIS FILE IS GENERATED by \`scripts/generate-content.mjs\`.
// Do not edit by hand. Sources live in \`content/docs/**/*.mdx\`.
// -----------------------------------------------------------------------------

import type { MDXContent } from "mdx/types";

${importLines.join("\n")}

export interface DocData {
  title: string;
  description: string;
  category: string;
}

export interface DocPage {
  slug: string[];
  url: string;
  data: DocData;
  body: MDXContent;
}

export const pages: DocPage[] = [
${pageEntries.join("\n")}
];
`;

mkdirSync(outputDir, { recursive: true });
writeFileSync(join(outputDir, "source.ts"), manifest);

// -----------------------------------------------------------------------------
// Resources library: MDX guides, recipes and reference articles
// -----------------------------------------------------------------------------

const resourcesDir = join(appDir, "content", "resources");
const resourceCategoryOrder = ["guides", "recipes", "reference"];

function countWords(text) {
  return text.trim().split(/\s+/).filter(Boolean).length;
}

let resources = [];

if (existsSync(resourcesDir)) {
  resources = collectFiles(resourcesDir).map((filePath) => {
    const relPath = relative(resourcesDir, filePath)
      .replace(/\\/g, "/")
      .replace(/\.mdx$/, "");
    const segments = relPath.split("/");
    const category = segments[0];
    const slug = segments[segments.length - 1];
    const { data, content } = parseFrontmatter(
      readFileSync(filePath, "utf8")
    );
    const fallbackTitle = titleCase(slug);
    const raw = content.trim();
    const words = countWords(raw);
    const orderValue = Number(data.order);

    return {
      id: relPath,
      slug,
      category,
      url: `/resources/${relPath}`,
      data: {
        title: data.title ? String(data.title) : fallbackTitle,
        description: data.description ? String(data.description) : "",
        updated: data.updated ? String(data.updated) : "",
        order: Number.isFinite(orderValue) ? orderValue : 999,
        readingTime: Math.max(1, Math.ceil(words / 200)),
        wordCount: words,
      },
      content: convertTables(content),
      raw,
      source: `apps/web/content/resources/${relPath}.mdx`,
    };
  });

  resources.sort((a, b) => {
    const categoryDiff =
      resourceCategoryOrder.indexOf(a.category) -
      resourceCategoryOrder.indexOf(b.category);
    if (categoryDiff !== 0) return categoryDiff;
    if (a.data.order !== b.data.order) return a.data.order - b.data.order;
    return a.data.title.localeCompare(b.data.title, "en");
  });
}

for (const resource of resources) {
  const dest = join(outputDir, "resources", "content", `${resource.id}.mdx`);
  mkdirSync(dirname(dest), { recursive: true });
  writeFileSync(dest, resource.content);
}

const resourceMetaEntries = resources.map((resource) => ({
  id: resource.id,
  slug: resource.slug,
  category: resource.category,
  title: resource.data.title,
  description: resource.data.description,
  updated: resource.data.updated,
  url: resource.url,
  readingTime: resource.data.readingTime,
  wordCount: resource.data.wordCount,
  source: resource.source,
}));

writeFileSync(
  join(outputDir, "resources-meta.ts"),
  `// -----------------------------------------------------------------------------
// THIS FILE IS GENERATED by \`scripts/generate-content.mjs\`.
// Do not edit by hand. Sources live in \`content/resources/**/*.mdx\`.
// -----------------------------------------------------------------------------

export interface ResourceMetaRecord {
  id: string;
  slug: string;
  category: string;
  title: string;
  description: string;
  updated: string;
  url: string;
  readingTime: number;
  wordCount: number;
  source: string;
}

export const resourcesMeta: ResourceMetaRecord[] = ${JSON.stringify(
    resourceMetaEntries,
    null,
    2
  )};
`
);

const resourceImports = resources
  .map(
    (resource) =>
      `import * as resource_${cleanIdentifier(resource.id)} from "@/content.generated/resources/content/${resource.id}.mdx";`
  )
  .join("\n");

const resourceBodyEntries = resources
  .map(
    (resource) =>
      `  ${JSON.stringify(resource.id)}: resource_${cleanIdentifier(resource.id)}.default,`
  )
  .join("\n");

writeFileSync(
  join(outputDir, "resources.ts"),
  `// -----------------------------------------------------------------------------
// THIS FILE IS GENERATED by \`scripts/generate-content.mjs\`.
// Do not edit by hand. Sources live in \`content/resources/**/*.mdx\`.
// -----------------------------------------------------------------------------

import type { MDXContent } from "mdx/types";

import { resourcesMeta, type ResourceMetaRecord } from "./resources-meta";

${resourceImports}

export interface ResourcePage extends ResourceMetaRecord {
  body: MDXContent;
}

const resourceBodies: Record<string, MDXContent> = {
${resourceBodyEntries}
};

export const resourcePages: ResourcePage[] = resourcesMeta.map((meta) => ({
  ...meta,
  body: resourceBodies[meta.id],
}));
`
);

// Plain-text export for /llms-full.txt: complete Markdown for docs guides and
// every resource article, so agents can read the full context in one request.
const llmsSections = [];
const docsForLlms = pages.filter(
  (page) =>
    page.slug[0] !== "components" && page.slug[0] !== "cards"
);

const docSectionTitles = {
  "getting-started": "Getting started",
  guides: "Docs guides",
  blocks: "Blocks",
  templates: "Templates",
};

llmsSections.push("# ElloraUI — Full Documentation\n");
llmsSections.push(
  "> ElloraUI is a copy-and-own React component library and CLI. Components are typed, accessible, themeable with CSS tokens and written to be copied into your repository. Canonical site: https://elloraui.com. Machine-readable index: https://elloraui.com/llms.txt.\n"
);

for (const page of docsForLlms) {
  const section = page.slug[0];
  const heading = docSectionTitles[section] ?? titleCase(section);
  if (!llmsSections.includes(`# ${heading}\n`)) {
    llmsSections.push(`# ${heading}\n`);
  }
  llmsSections.push(
    `## ${page.data.title}\n\nURL: https://elloraui.com${page.url}\nSource: https://github.com/shivamx64/elloraui/blob/main/${page.source}\n\n${page.raw}\n`
  );
}

for (const category of resourceCategoryOrder) {
  const items = resources.filter((item) => item.category === category);
  if (items.length === 0) continue;
  const heading = titleCase(category);
  llmsSections.push(`# ${heading}\n`);
  for (const item of items) {
    llmsSections.push(
      `## ${item.data.title}\n\nURL: https://elloraui.com${item.url}\nSource: https://github.com/shivamx64/elloraui/blob/main/${item.source}\nReading time: ${item.data.readingTime} min\n\n${item.raw}\n`
    );
  }
}

writeFileSync(
  join(outputDir, "llms-full.ts"),
  `// -----------------------------------------------------------------------------
// THIS FILE IS GENERATED by \`scripts/generate-content.mjs\`.
// Do not edit by hand. Source: content/docs and content/resources Markdown.
// -----------------------------------------------------------------------------

export const llmsFullText: string = ${JSON.stringify(
    llmsSections.join("\n").trim() + "\n"
  )};
`
);

// -----------------------------------------------------------------------------
// Block sources
// -----------------------------------------------------------------------------

// Block source is shown verbatim in the detail panel. Inlining it at build
// time keeps the serverless page from reading source files at request time.
const blockFiles = {
  "hero-arch": "hero-arch.tsx",
  "hero-beams": "hero-beams.tsx",
  "hero-dot-field": "hero-dot-field.tsx",
  "hero-aurora": "hero-aurora.tsx",
};

const blockSources = Object.fromEntries(
  Object.entries(blockFiles).map(([slug, file]) => [
    slug,
    readFileSync(join(appDir, "components/marketing/blocks", file), "utf8"),
  ])
);

writeFileSync(
  join(outputDir, "blocks.ts"),
  `// -----------------------------------------------------------------------------
// THIS FILE IS GENERATED by \`scripts/generate-content.mjs\`.
// Do not edit by hand. Sources live in \`components/marketing/blocks/*.tsx\`.
// -----------------------------------------------------------------------------

export const blockSources: Record<string, string> = ${JSON.stringify(
    blockSources,
    null,
    2
  )};
`
);

// Release notes are generated from the root CHANGELOG.md so the repository
// changelog is the single source of truth for the website.
const changelogPath = join(appDir, "..", "..", "CHANGELOG.md");

function parseChangelog(markdown) {
  const releases = [];
  let release = null;
  let group = null;
  let currentItem = null;

  const flushItem = () => {
    if (currentItem && group) {
      group.items.push(currentItem.trim());
    }
    currentItem = null;
  };

  for (const rawLine of markdown.split(/\r?\n/)) {
    const line = rawLine.trimEnd();
    const heading = line.match(
      /^##\s+\[([^\]]+)\](?:\s+[—-]\s+(.+))?$/
    );

    if (heading) {
      flushItem();
      release = {
        version: heading[1].trim(),
        date: heading[2]?.trim() || "Unreleased",
        groups: [],
      };
      releases.push(release);
      group = null;
      continue;
    }

    if (!release) continue;

    const groupHeading = line.match(/^###\s+(.+)$/);
    if (groupHeading) {
      flushItem();
      group = { title: groupHeading[1].trim(), items: [] };
      release.groups.push(group);
      continue;
    }

    if (!group) continue;

    const bullet = line.match(/^-\s+(.*)$/);
    if (bullet) {
      flushItem();
      if (bullet[1].trim()) currentItem = bullet[1].trim();
      continue;
    }

    if (/^\s{2,}\S/.test(line) && currentItem) {
      currentItem += ` ${line.trim()}`;
      continue;
    }

    flushItem();
    if (line.trim() !== "") group = null;
  }

  flushItem();
  return releases;
}

const releases = parseChangelog(readFileSync(changelogPath, "utf8"));

writeFileSync(
  join(outputDir, "releases.ts"),
  `// -----------------------------------------------------------------------------
// THIS FILE IS GENERATED by \`scripts/generate-content.mjs\`.
// Do not edit by hand. Source is the root \`CHANGELOG.md\`.
// -----------------------------------------------------------------------------

export interface ReleaseNoteGroup {
  title: string;
  items: string[];
}

export interface ReleaseNote {
  version: string;
  date: string;
  groups: ReleaseNoteGroup[];
}

export const releases: ReleaseNote[] = ${JSON.stringify(releases, null, 2)};
`
);

// Globe textures live once in packages/ui/assets/globe and are served from
// the website's /globe path. Generated output is gitignored.
const globeAssetsDir = join(appDir, "..", "..", "packages", "ui", "assets", "globe");
const globePublicDir = join(appDir, "public", "globe");

if (existsSync(globeAssetsDir)) {
  mkdirSync(globePublicDir, { recursive: true });
  for (const name of readdirSync(globeAssetsDir)) {
    copyFileSync(join(globeAssetsDir, name), join(globePublicDir, name));
  }
}

console.log(
  `[generate-content] Wrote ${pages.length} docs, ${resources.length} resources, ${Object.keys(blockSources).length} block sources and ${releases.length} releases → ${relative(appDir, outputDir)}`
);
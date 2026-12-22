import { resourceCategories } from "@/config/resources";
import { blocks } from "@/config/blocks";
import { components } from "@/config/registry";
import { siteConfig } from "@/config/site";
import { resourcesMeta } from "@/content.generated/resources-meta";
import { getPages } from "@/lib/source";

export const dynamic = "force-static";

function absolute(path: string): string {
  return new URL(path, siteConfig.url).toString();
}

const CATALOG_SECTIONS = new Set(["components", "cards"]);

export function GET() {
  const docPages = getPages().filter(
    (page) => !CATALOG_SECTIONS.has(page.slug[0] ?? "")
  );

  const lines: string[] = [
    `# ${siteConfig.name}`,
    "",
    `> ${siteConfig.description} Canonical site: ${siteConfig.url}.`,
    "",
    `ElloraUI ships ${components.length} typed React components and ${blocks.length} copyable blocks for Tailwind CSS v4, with light and dark themes driven by semantic CSS tokens. Components can be installed from the npm package or copied into a repository with the \`ellora\` CLI.`,
    "",
    "## Core pages",
    "",
    `- [Home](${absolute("/")}): Product overview, install commands and featured components.`,
    `- [Components](${absolute("/components")}): The full catalog of ${components.length} components with live previews and documentation.`,
    `- [Blocks](${absolute("/blocks")}): ${blocks.length} composed sections with source and install commands.`,
    `- [Templates](${absolute("/templates")}): Dashboard, authentication and settings starter layouts.`,
    `- [Resources](${absolute("/resources")}): Guides, recipes and reference for building with ElloraUI.`,
    "",
    "## Documentation",
    "",
    ...docPages.map((page) => {
      const description = page.data.description
        ? `: ${page.data.description}`
        : "";

      return `- [${page.data.title}](${absolute(page.url)})${description}`;
    }),
    "",
  ];

  for (const category of resourceCategories) {
    const items = resourcesMeta.filter(
      (resource) => resource.category === category.id
    );

    if (items.length === 0) continue;

    lines.push(`## ${category.title}`, "");
    lines.push(category.description, "");

    for (const item of items) {
      lines.push(
        `- [${item.title}](${absolute(item.url)}): ${item.description} (${item.readingTime} min read)`
      );
    }

    lines.push("");
  }

  lines.push(
    "## Product",
    "",
    `- [Release notes](${absolute("/changelog")}): What changed in each release, generated from CHANGELOG.md.`,
    `- [Roadmap](${absolute("/roadmap")}): What is available today, in progress and planned next.`,
    "",
    "## Machine-readable",
    "",
    `- [Full text export](${absolute("/llms-full.txt")}): Complete Markdown for the documentation guides, blocks, template notes and every resource article.`,
    `- [Registry index](${absolute("/r/registry.json")}): JSON index of every component and block, with item endpoints at /r/<slug>.json.`,
    `- [Sitemap](${absolute("/sitemap.xml")}): Every public URL on the site.`,
    `- [GitHub repository](${siteConfig.links.github}): Source for the UI package, CLI, registry and website.`,
    ""
  );

  return new Response(lines.join("\n"), {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "public, max-age=3600",
    },
  });
}

import { existsSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

import { describe, expect, it } from "vitest";

import {
  getResourceCategory,
  isResourceCategoryId,
  resourceCategories,
  resourceHubGroups,
  resourceProductLinks,
} from "../config/resources";
import { components } from "../config/registry";
import { releases } from "../content.generated/releases";
import { llmsFullText } from "../content.generated/llms-full";
import { resourcesMeta } from "../content.generated/resources-meta";
import {
  getLatestPublishedVersion,
  getNewComponentsForRelease,
  getReleaseAnchorId,
} from "../lib/changelog";
import {
  absoluteUrl,
  articleJsonLd,
  breadcrumbJsonLd,
  buildPageMetadata,
  collectionPageJsonLd,
  webPageJsonLd,
} from "../lib/seo";

const webRoot = fileURLToPath(new URL("../", import.meta.url));

describe("resources library configuration", () => {
  it("defines the three formats with unique ids and hrefs", () => {
    expect(resourceCategories.map((category) => category.id)).toEqual([
      "guides",
      "recipes",
      "reference",
    ]);
    expect(new Set(resourceCategories.map((category) => category.id)).size).toBe(
      resourceCategories.length,
    );
    expect(new Set(resourceCategories.map((category) => category.href)).size).toBe(
      resourceCategories.length,
    );

    for (const category of resourceCategories) {
      expect(category.href).toBe(`/resources/${category.id}`);
      expect(isResourceCategoryId(category.id)).toBe(true);
      expect(getResourceCategory(category.id)?.title).toBe(category.title);
      expect(category.summary.length).toBeGreaterThan(20);
      expect(category.description.length).toBeGreaterThan(80);
    }

    expect(isResourceCategoryId("components")).toBe(false);
    expect(getResourceCategory("components")).toBeUndefined();
  });

  it("groups hub and navigation links with All resources first", () => {
    expect(resourceHubGroups.map((group) => group.title)).toEqual([
      "Library",
      "Product",
    ]);

    expect(resourceHubGroups[0].links.map((link) => link.href)).toEqual([
      "/resources",
      "/resources/guides",
      "/resources/recipes",
      "/resources/reference",
    ]);
    expect(resourceHubGroups[1].links.map((link) => link.href)).toEqual(
      resourceProductLinks.map((link) => link.href),
    );

    const allHrefs = resourceHubGroups.flatMap((group) =>
      group.links.map((link) => link.href),
    );
    expect(new Set(allHrefs).size).toBe(allHrefs.length);

    for (const group of resourceHubGroups) {
      for (const link of group.links) {
        expect(link.title.trim().length).toBeGreaterThan(0);
        expect(link.description.trim().length).toBeGreaterThan(10);
      }
    }
  });
});

describe("resources manifest", () => {
  it("ships unique, typed articles with real files", () => {
    expect(resourcesMeta).toHaveLength(9);
    expect(new Set(resourcesMeta.map((item) => item.id)).size).toBe(
      resourcesMeta.length,
    );
    expect(new Set(resourcesMeta.map((item) => item.url)).size).toBe(
      resourcesMeta.length,
    );

    for (const item of resourcesMeta) {
      expect(isResourceCategoryId(item.category)).toBe(true);
      expect(item.url).toBe(`/resources/${item.category}/${item.slug}`);
      expect(item.id).toBe(`${item.category}/${item.slug}`);
      expect(item.title.trim().length).toBeGreaterThan(10);
      expect(item.description.trim().length).toBeGreaterThan(60);
      expect(item.updated).toMatch(/^\d{4}-\d{2}-\d{2}$/);
      expect(Number.isNaN(new Date(item.updated).getTime())).toBe(false);

      expect(item.source).toBe(`apps/web/content/resources/${item.id}.mdx`);
      expect(
        existsSync(path.join(webRoot, "content", "resources", `${item.id}.mdx`))
      ).toBe(true);
    }
  });

  it("keeps every article in the 600–1200 word range", () => {
    for (const item of resourcesMeta) {
      expect(item.wordCount).toBeGreaterThanOrEqual(600);
      expect(item.wordCount).toBeLessThanOrEqual(1200);
      expect(item.readingTime).toBe(Math.max(1, Math.ceil(item.wordCount / 200)));
    }
  });

  it("balances the collection across the three categories", () => {
    for (const category of resourceCategories) {
      const items = resourcesMeta.filter(
        (item) => item.category === category.id
      );
      expect(items.length).toBeGreaterThanOrEqual(3);
    }
  });

  it("includes every resource and docs guide in the full text export", () => {
    expect(llmsFullText.startsWith("# ElloraUI")).toBe(true);
    expect(llmsFullText).toContain("https://elloraui.com/docs/getting-started/introduction");
    expect(llmsFullText).toContain("https://elloraui.com/docs/guides/animations");
    expect(llmsFullText).toContain("https://elloraui.com/llms.txt");

    for (const item of resourcesMeta) {
      expect(llmsFullText).toContain(`URL: https://elloraui.com${item.url}`);
      expect(llmsFullText).toContain(`## ${item.title}`);
      expect(llmsFullText).toContain(item.source);
    }
  });
});

describe("SEO metadata and JSON-LD", () => {
  it("resolves absolute URLs from site-relative paths", () => {
    expect(absoluteUrl("/resources")).toBe("https://elloraui.com/resources");
    expect(absoluteUrl("https://example.com/page")).toBe(
      "https://example.com/page"
    );
  });

  it("builds canonical, Open Graph, Twitter and llms metadata", () => {
    const metadata = buildPageMetadata({
      title: "Resources",
      description: "Guides, recipes and reference.",
      path: "/resources",
      keywords: ["ElloraUI", "React"],
    });

    expect(metadata.title).toBe("Resources");
    expect(metadata.keywords).toEqual(["ElloraUI", "React"]);
    expect(metadata.alternates).toMatchObject({
      canonical: "/resources",
      types: { "text/plain": "https://elloraui.com/llms.txt" },
    });
    expect(metadata.openGraph).toMatchObject({
      type: "website",
      url: "https://elloraui.com/resources",
      title: "Resources — ElloraUI",
      siteName: "ElloraUI",
    });
    expect(metadata.twitter).toMatchObject({
      card: "summary_large_image",
      title: "Resources — ElloraUI",
    });
  });

  it("adds article fields for resource detail pages", () => {
    const metadata = buildPageMetadata({
      title: "Motion with restraint",
      description: "A working approach to motion.",
      path: "/resources/guides/motion-with-restraint",
      type: "article",
      modifiedTime: "2026-12-22",
      section: "Guides",
    });

    expect(metadata.openGraph).toMatchObject({
      type: "article",
      url: "https://elloraui.com/resources/guides/motion-with-restraint",
      modifiedTime: "2026-12-22",
      section: "Guides",
    });
  });

  it("builds breadcrumb, collection, article and web page schema", () => {
    const breadcrumb = breadcrumbJsonLd([
      { name: "Resources", path: "/resources" },
      { name: "Guides", path: "/resources/guides" },
    ]);

    expect(breadcrumb).toMatchObject({
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
    });
    expect(breadcrumb.itemListElement).toEqual([
      {
        "@type": "ListItem",
        position: 1,
        name: "Resources",
        item: "https://elloraui.com/resources",
      },
      {
        "@type": "ListItem",
        position: 2,
        name: "Guides",
        item: "https://elloraui.com/resources/guides",
      },
    ]);

    const collection = collectionPageJsonLd({
      name: "ElloraUI Resources",
      description: "Guides.",
      path: "/resources",
      items: [{ name: "One", path: "/resources/guides/one", description: "First." }],
    });

    expect(collection["@type"]).toBe("CollectionPage");
    expect(collection.mainEntity).toMatchObject({
      "@type": "ItemList",
      numberOfItems: 1,
    });
    expect(collection.mainEntity.itemListElement[0]).toMatchObject({
      position: 1,
      name: "One",
      url: "https://elloraui.com/resources/guides/one",
    });

    const article = articleJsonLd({
      title: "Motion with restraint",
      description: "A working approach to motion.",
      path: "/resources/guides/motion-with-restraint",
      category: "Guides",
      categoryPath: "/resources/guides",
      updated: "2026-12-22",
      wordCount: 910,
      readingMinutes: 5,
    });

    expect(article).toMatchObject({
      "@type": "TechArticle",
      headline: "Motion with restraint",
      articleSection: "Guides",
      dateModified: "2026-12-22",
      wordCount: 910,
      timeRequired: "PT5M",
    });
    expect(article.isPartOf).toMatchObject({
      "@type": "CollectionPage",
      url: "https://elloraui.com/resources/guides",
    });

    const webpage = webPageJsonLd({
      name: "Roadmap",
      description: "What is next.",
      path: "/roadmap",
    });
    expect(webpage).not.toHaveProperty("hasPart");

    const withParts = webPageJsonLd({
      name: "Release notes",
      description: "Changes.",
      path: "/changelog",
      modifiedTime: "2026-12-21",
      hasPart: [{ name: "v0.3.0", path: "/changelog#v0.3.0" }],
    });
    expect(withParts).toMatchObject({
      hasPart: [
        {
          "@type": "WebPage",
          name: "v0.3.0",
          url: "https://elloraui.com/changelog#v0.3.0",
        },
      ],
    });
  });
});

describe("release notes mapping", () => {
  it("keeps Latest on the newest published release, not Unreleased", () => {
    expect(releases[0].version).toBe("Unreleased");
    expect(getLatestPublishedVersion(releases)).toBe("0.3.0");
    expect(getLatestPublishedVersion([{ version: "Unreleased" }])).toBeUndefined();
  });

  it("maps new components to the correct release", () => {
    const unreleased = getNewComponentsForRelease("Unreleased", components);
    expect(unreleased.map((component) => component.slug).sort()).toEqual(
      [
        "button-to-progress",
        "liquid-heart",
        "morphing-dialog",
        "morphing-panel",
        "origin-aware-menu",
        "search-expand",
        "skeleton-handoff",
        "text-morph",
        "toast-stack",
        "velocity-tilt",
      ].sort()
    );

    const initial = getNewComponentsForRelease("0.1.0", components);
    expect(initial.map((component) => component.slug)).toContain("button");
    expect(initial.map((component) => component.slug)).not.toContain(
      "button-to-progress"
    );

    const current = getNewComponentsForRelease("0.3.0", components);
    expect(current.map((component) => component.slug)).toContain("globe");
    expect(current.map((component) => component.slug)).not.toContain("button");

    const cards = getNewComponentsForRelease("0.2.0", components);
    expect(cards.map((component) => component.slug)).toContain("tilt-card");
  });

  it("creates stable release anchors", () => {
    expect(getReleaseAnchorId("Unreleased")).toBe("unreleased");
    expect(getReleaseAnchorId("0.3.0")).toBe("v0.3.0");
  });
});

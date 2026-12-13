import { pages } from "@/content.generated/source";

import type { SidebarGroup } from "@/lib/sidebar";

import type {
  DocData,
  DocPage,
} from "@/content.generated/source";

export type { DocData, DocPage };

export const source = {
  pages,
};

export function getPage(slug: string[]): DocPage | undefined {
  const key = slug.join("/");

  return pages.find((page) => page.slug.join("/") === key);
}

export function getPages(): DocPage[] {
  return pages;
}

export function getPageTree(): DocPage[] {
  return pages;
}

function titleCase(value: string): string {
  return value
    .split("-")
    .map((word) => (word ? word[0].toUpperCase() + word.slice(1) : word))
    .join(" ");
}

/** Component and card docs render inside the `/components` catalog shell. */
const CATALOG_SECTIONS = new Set(["components", "cards"]);

export function isCatalogPage(page: DocPage): boolean {
  return Boolean(page.slug[0] && CATALOG_SECTIONS.has(page.slug[0]));
}

/**
 * Derives the sidebar groups directly from the generated manifest.
 * Pages are already section-ordered and alphabetically sorted inside
 * each section by the content generator, so this scales to any number
 * of pages without configuration.
 */
export function getSidebarTree(): SidebarGroup[] {
  const groups: SidebarGroup[] = [];

  for (const page of pages) {
    const [section] = page.slug;

    if (section && CATALOG_SECTIONS.has(section)) continue;

    const current = groups[groups.length - 1];

    if (!current || current.title !== titleCase(section)) {
      groups.push({
        title: titleCase(section ?? "Documentation"),
        items: [],
      });
    }

    groups[groups.length - 1].items.push({
      title: page.data.title,
      href: page.url,
    });
  }

  return groups;
}

export interface PageNeighbors {
  previous: DocPage | null;
  next: DocPage | null;
}

export function getNeighbors(slug: string[]): PageNeighbors {
  const key = slug.join("/");

  // Component and card docs live in the catalog shell; keep the docs
  // pagination inside the docs tree instead of linking through redirects.
  const docsPages = pages.filter((page) => !isCatalogPage(page));
  const index = docsPages.findIndex((page) => page.slug.join("/") === key);

  return {
    previous: index > 0 ? docsPages[index - 1] : null,
    next:
      index >= 0 && index < docsPages.length - 1
        ? docsPages[index + 1]
        : null,
  };
}

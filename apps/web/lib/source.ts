import { pages } from "@/content.generated/source";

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

export interface PageNeighbors {
  previous: DocPage | null;
  next: DocPage | null;
}

export function getNeighbors(slug: string[]): PageNeighbors {
  const key = slug.join("/");

  const index = pages.findIndex((page) => page.slug.join("/") === key);

  return {
    previous: index > 0 ? pages[index - 1] : null,
    next: index < pages.length - 1 ? pages[index + 1] : null,
  };
}

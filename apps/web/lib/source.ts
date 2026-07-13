import { docs } from "../source.config";

export const source = docs.toSource();

export function getPage(slug: string[]) {
  return source.getPage(slug);
}

export function getPages() {
  return source.getPages();
}

export function getPageTree() {
  return source.pageTree;
}

export function getNeighbors(slug: string[]) {
  const pages = source.getPages();

  const index = pages.findIndex((page) => {
    return page.slugs.join("/") === slug.join("/");
  });

  return {
    previous: index > 0 ? pages[index - 1] : null,
    next: index < pages.length - 1 ? pages[index + 1] : null,
  };
}
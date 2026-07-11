import { docs } from "../source.config";

export const source = docs.toSource();

export function getPage(slug: string[]) {
  return source.getPage(slug);
}

export function getPages() {
  return source.getPages();
}

export function getTree() {
  return source.pageTree;
}
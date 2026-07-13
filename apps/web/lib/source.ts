import { docs } from "collections/server";
import { loader } from "fumadocs-core/source";

export const source = loader({
  baseUrl: "/docs",
  source: docs.toFumadocsSource(),
});

export function getPage(slug?: string[]) {
  return source.getPage(slug);
}

export function getPages() {
  return source.getPages();
}

export function getTree() {
  return source.pageTree;
}
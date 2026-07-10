import fs from "node:fs";
import path from "node:path";

import matter from "gray-matter";

const DOCS_PATH = path.join(process.cwd(), "content", "docs");

export function getDocBySlug(slug: string[]) {
  const filePath = path.join(DOCS_PATH, ...slug) + ".mdx";

  if (!fs.existsSync(filePath)) {
    return null;
  }

  const source = fs.readFileSync(filePath, "utf8");

  const { data, content } = matter(source);

  return {
    slug,
    frontmatter: data,
    content,
  };
}
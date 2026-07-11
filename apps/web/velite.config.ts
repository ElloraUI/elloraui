import { defineConfig, defineCollection, s } from "velite";

const docs = defineCollection({
  name: "docs",
  pattern: "content/docs/**/*.mdx",
  schema: s.object({
    title: s.string(),
    description: s.string(),
    group: s.string(),
    order: s.number(),
    slug: s.path(),
    content: s.mdx(),
  }),
});

export default defineConfig({
  root: ".",
  output: ".velite",
  collections: {
    docs,
  },
});
import type { MDXComponents } from "mdx/types";

import {
  Callout,
  ComponentPreview,
  DocsHeading1,
  DocsHeading2,
  DocsHeading3,
  DocsListItem,
  DocsParagraph,
  DocsUnorderedList,
  Steps,
  Tabs,
} from "@/components/docs/mdx";

import { CodeBlock as CodeBlockComponent } from "@/components/docs/code";

export const mdxComponents: MDXComponents = {
  pre: CodeBlockComponent,
  Callout,
  Tabs,
  Steps,
  ComponentPreview,
  h1: DocsHeading1,
  h2: DocsHeading2,
  h3: DocsHeading3,
  p: DocsParagraph,
  ul: DocsUnorderedList,
  li: DocsListItem,
};

export function getMDXComponents(
  components: MDXComponents = {}
): MDXComponents {
  return {
    ...mdxComponents,
    ...components,
  };
}
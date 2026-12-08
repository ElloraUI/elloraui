import type { MDXComponents } from "mdx/types";

import {
  Callout,
  ComponentPreview,
  DocsBlockquote,
  DocsH1,
  DocsH2,
  DocsH3,
  DocsH4,
  DocsLink,
  DocsListItem,
  DocsOrderedList,
  DocsParagraph,
  DocsStrong,
  DocsTable,
  DocsTd,
  DocsTh,
  DocsThead,
  DocsUnorderedList,
  Install,
  PropsTable,
  Steps,
  Tabs,
} from "@/components/docs/mdx";

import { CodeBlock as CodeBlockComponent } from "@/components/docs/code";

import { demos } from "@/components/docs/demos";

import * as ui from "@elloraui/ui";

export function getMDXComponents(
  components: MDXComponents = {}
): MDXComponents {
  return {
    pre: CodeBlockComponent,
    Callout,
    Tabs,
    Steps,
    ComponentPreview,
    Install,
    PropsTable,
    // Capitalized aliases are used by generated pipe tables in
    // `scripts/generate-content.mjs`.
    DocsTable,
    DocsThead,
    DocsTh,
    DocsTd,
    demos,
    ui,
    h1: DocsH1,
    h2: DocsH2,
    h3: DocsH3,
    h4: DocsH4,
    p: DocsParagraph,
    a: DocsLink,
    strong: DocsStrong,
    ul: DocsUnorderedList,
    ol: DocsOrderedList,
    li: DocsListItem,
    blockquote: DocsBlockquote,
    table: DocsTable,
    thead: DocsThead,
    th: DocsTh,
    td: DocsTd,
    ...components,
  } as unknown as MDXComponents;
}
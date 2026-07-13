import type { MDXComponents } from "mdx/types";

import {
  Callout,
  ComponentPreview,
  Steps,
  Tabs,
} from "@/components/docs/mdx";

import { CodeBlock } from "@/components/docs/code";

export const mdxComponents: MDXComponents = {
  pre: CodeBlock,

  Callout,

  Tabs,

  Steps,

  ComponentPreview,
};

export function useMDXComponents(
  components: MDXComponents = {}
): MDXComponents {
  return {
    ...mdxComponents,
    ...components,
  };
}
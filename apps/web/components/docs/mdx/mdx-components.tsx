import type { MDXComponents } from "mdx/types";

import { Callout } from "./callout";
import { CodeBlock } from "./code-block";
import { ComponentPreview } from "./component-preview";
import { Steps } from "./steps";
import { Tabs } from "./tabs";

export function useMDXComponents(
  components: MDXComponents
): MDXComponents {
  return {
    Callout,
    CodeBlock,
    ComponentPreview,
    Steps,
    Tabs,

    h1: (props) => (
      <h1
        className="mt-10 text-5xl font-bold tracking-tight"
        {...props}
      />
    ),

    h2: (props) => (
      <h2
        className="mt-14 border-b border-neutral-200 pb-3 text-3xl font-semibold"
        {...props}
      />
    ),

    h3: (props) => (
      <h3
        className="mt-10 text-2xl font-semibold"
        {...props}
      />
    ),

    p: (props) => (
      <p
        className="my-5 leading-8 text-neutral-700"
        {...props}
      />
    ),

    ul: (props) => (
      <ul
        className="my-6 list-disc space-y-2 pl-6"
        {...props}
      />
    ),

    li: (props) => (
      <li
        className="leading-8"
        {...props}
      />
    ),

    ...components,
  };
}
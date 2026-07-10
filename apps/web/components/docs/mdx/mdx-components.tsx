import type { MDXComponents } from "mdx/types";

import { Callout } from "./callout";
import { CodeBlock } from "./code-block";
import { Steps } from "./steps";

export function useMDXComponents(
  components: MDXComponents
): MDXComponents {
  return {
    Callout,
    CodeBlock,
    Steps,

    h1: (props) => (
      <h1
        className="mt-10 scroll-m-20 text-5xl font-bold tracking-tight"
        {...props}
      />
    ),

    h2: (props) => (
      <h2
        className="mt-14 scroll-m-20 border-b border-neutral-200 pb-3 text-3xl font-semibold"
        {...props}
      />
    ),

    h3: (props) => (
      <h3
        className="mt-10 scroll-m-20 text-2xl font-semibold"
        {...props}
      />
    ),

    p: (props) => (
      <p
        className="leading-8 text-neutral-700"
        {...props}
      />
    ),

    code: CodeBlock,

    ...components,
  };
}
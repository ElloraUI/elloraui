import GithubSlugger from "github-slugger";
import type { HTMLAttributes, ReactNode } from "react";

import type { MDXComponents } from "mdx/types";

import { Callout } from "./callout";
import { CodeBlock } from "./code-block";
import { ComponentPreview } from "./component-preview";
import { Steps } from "./steps";
import { Tabs } from "./tabs";

const slugger = new GithubSlugger();

export function resetHeadingSlugger() {
  slugger.reset();
}

function extractText(node: ReactNode): string {
  if (typeof node === "string" || typeof node === "number") {
    return String(node);
  }

  if (Array.isArray(node)) {
    return node.map(extractText).join("");
  }

  if (
    node &&
    typeof node === "object" &&
    "props" in node &&
    node.props &&
    typeof node.props === "object" &&
    "children" in node.props
  ) {
    return extractText(node.props.children as ReactNode);
  }

  return "";
}

function slugChildren(children: ReactNode): string {
  return slugger.slug(extractText(children));
}

export function DocsHeading1(props: HTMLAttributes<HTMLHeadingElement>) {
  const id = props.id ?? slugChildren(props.children);

  return (
    <h1
      id={id}
      className="mt-10 scroll-mt-24 text-display-md font-medium tracking-tight text-foreground"
      {...props}
    />
  );
}

export function DocsHeading2(props: HTMLAttributes<HTMLHeadingElement>) {
  const id = props.id ?? slugChildren(props.children);

  return (
    <h2
      id={id}
      className="mt-14 scroll-mt-24 border-b border-line pb-3 text-2xl font-medium tracking-tight text-foreground"
      {...props}
    />
  );
}

export function DocsHeading3(props: HTMLAttributes<HTMLHeadingElement>) {
  const id = props.id ?? slugChildren(props.children);

  return (
    <h3
      id={id}
      className="mt-10 scroll-mt-24 text-xl font-medium tracking-tight text-foreground"
      {...props}
    />
  );
}

export function DocsParagraph(props: HTMLAttributes<HTMLParagraphElement>) {
  return (
    <p
      className="my-5 text-[16px] leading-[1.8] text-muted"
      {...props}
    />
  );
}

export function DocsUnorderedList(props: HTMLAttributes<HTMLUListElement>) {
  return (
    <ul
      className="my-6 list-disc space-y-2 pl-6 text-[16px] leading-[1.8] text-muted"
      {...props}
    />
  );
}

export function DocsListItem(props: HTMLAttributes<HTMLLIElement>) {
  return (
    <li
      className="leading-[1.8]"
      {...props}
    />
  );
}

export function useMDXComponents(
  components: MDXComponents
): MDXComponents {
  return {
    Callout,
    CodeBlock,
    ComponentPreview,
    Steps,
    Tabs,

    h1: DocsHeading1,
    h2: DocsHeading2,
    h3: DocsHeading3,
    p: DocsParagraph,
    ul: DocsUnorderedList,
    li: DocsListItem,

    ...components,
  };
}

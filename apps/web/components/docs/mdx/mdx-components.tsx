import GithubSlugger from "github-slugger";
import { Link2 } from "lucide-react";
import type { HTMLAttributes, ReactNode } from "react";

import type { MDXComponents } from "mdx/types";

import { Callout } from "./callout";
import { ComponentPreview } from "./component-preview";
import { Install } from "./install";
import { PropsTable } from "./props-table";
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

function headingId(props: HTMLAttributes<HTMLHeadingElement>): string {
  return props.id ?? slugChildren(props.children);
}

export function DocsH1(props: HTMLAttributes<HTMLHeadingElement>) {
  return (
    <h1
      id={headingId(props)}
      className="scroll-mt-28 text-display-md font-medium tracking-tight text-foreground"
      {...props}
    />
  );
}

export function DocsH2(props: HTMLAttributes<HTMLHeadingElement>) {
  const id = headingId(props);

  return (
    <h2
      id={id}
      className="group mt-14 scroll-mt-28 text-[28px] font-semibold leading-tight tracking-[-0.025em] text-foreground md:text-[30px]"
      {...props}
    >
      <a href={`#${id}`} className="inline-flex items-center gap-2 outline-none">
        {props.children}
        <Link2
          className="h-4 w-4 shrink-0 text-faint opacity-0 transition-opacity duration-150 group-hover:opacity-100"
          aria-hidden="true"
        />
      </a>
    </h2>
  );
}

export function DocsH3(props: HTMLAttributes<HTMLHeadingElement>) {
  const id = headingId(props);

  return (
    <h3
      id={id}
      className="group mt-10 scroll-mt-28 text-[20px] font-semibold tracking-[-0.015em] text-foreground"
      {...props}
    >
      <a href={`#${id}`} className="inline-flex items-center gap-2 outline-none">
        {props.children}
        <Link2
          className="h-3.5 w-3.5 shrink-0 text-faint opacity-0 transition-opacity duration-150 group-hover:opacity-100"
          aria-hidden="true"
        />
      </a>
    </h3>
  );
}

export function DocsH4(props: HTMLAttributes<HTMLHeadingElement>) {
  const id = headingId(props);

  return (
    <h4
      id={id}
      className="group mt-8 scroll-mt-28 text-base font-semibold tracking-[-0.01em] text-foreground"
      {...props}
    >
      <a href={`#${id}`} className="inline-flex items-center gap-2 outline-none">
        {props.children}
        <Link2
          className="h-3.5 w-3.5 shrink-0 text-faint opacity-0 transition-opacity duration-150 group-hover:opacity-100"
          aria-hidden="true"
        />
      </a>
    </h4>
  );
}

export function DocsParagraph(props: HTMLAttributes<HTMLParagraphElement>) {
  return (
    <p
      className="my-5 text-[16px] leading-[1.7] text-muted [&_code]:text-[13px]"
      {...props}
    />
  );
}

export function DocsUnorderedList(props: HTMLAttributes<HTMLUListElement>) {
  return (
    <ul
      className="my-6 list-disc space-y-2 pl-6 text-[16px] leading-[1.7] text-muted marker:text-line-strong [&_code]:text-[13px]"
      {...props}
    />
  );
}

export function DocsOrderedList(props: HTMLAttributes<HTMLOListElement>) {
  return (
    <ol
      className="my-6 list-decimal space-y-2 pl-6 text-[16px] leading-[1.7] text-muted marker:text-faint [&_code]:text-[13px]"
      {...props}
    />
  );
}

export function DocsListItem(props: HTMLAttributes<HTMLLIElement>) {
  return <li className="leading-[1.7]" {...props} />;
}

export function DocsLink(props: HTMLAttributes<HTMLAnchorElement>) {
  return (
    <a
      className="font-medium text-foreground underline decoration-line-strong underline-offset-4 transition-colors hover:decoration-foreground"
      {...props}
    />
  );
}

export function DocsStrong(props: HTMLAttributes<HTMLElement>) {
  return <strong className="font-medium text-foreground" {...props} />;
}

export function DocsBlockquote(props: HTMLAttributes<HTMLQuoteElement>) {
  return (
    <blockquote
      className="my-6 border-l-2 border-foreground pl-5 text-[16px] leading-[1.7] text-muted italic"
      {...props}
    />
  );
}

export function DocsTable(props: HTMLAttributes<HTMLTableElement>) {
  return (
    <div className="my-6 overflow-x-auto rounded-xl border border-line">
      <table
        className="w-full min-w-[520px] border-collapse text-left text-sm [&_tbody_tr:last-child_td]:border-b-0"
        {...props}
      />
    </div>
  );
}

export function DocsThead(props: HTMLAttributes<HTMLTableSectionElement>) {
  return (
    <thead className="bg-soft/70 [&_th]:border-b [&_th]:border-line" {...props} />
  );
}

export function DocsTh(props: HTMLAttributes<HTMLTableCellElement>) {
  return (
    <th
      className="px-5 py-3 text-[12.5px] font-medium text-faint"
      {...props}
    />
  );
}

export function DocsTd(props: HTMLAttributes<HTMLTableCellElement>) {
  return (
    <td
      className="border-b border-line px-5 py-3.5 text-[14px] leading-[1.6] text-muted"
      {...props}
    />
  );
}

export function DocsTdCode(props: HTMLAttributes<HTMLElement>) {
  return (
    <code className="text-[13px] font-medium text-foreground" {...props} />
  );
}

export function useMDXComponents(
  components: MDXComponents
): MDXComponents {
  return {
    Callout,
    ComponentPreview,
    Install,
    PropsTable,
    Steps,
    Tabs,

    h1: DocsH1,
    h2: DocsH2,
    h3: DocsH3,
    h4: DocsH4,
    p: DocsParagraph,
    ul: DocsUnorderedList,
    ol: DocsOrderedList,
    li: DocsListItem,
    a: DocsLink,
    strong: DocsStrong,
    blockquote: DocsBlockquote,
    table: DocsTable,
    thead: DocsThead,
    th: DocsTh,
    td: DocsTd,

    ...components,
  };
}
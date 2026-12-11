import Link from "next/link";
import type { ReactNode } from "react";

export interface FaqItem {
  id: string;
  question: string;
  answer: ReactNode;
}

const linkClassName =
  "font-medium text-foreground underline decoration-line-strong underline-offset-4 transition-colors hover:decoration-foreground";

export const faqItems: FaqItem[] = [
  {
    id: "what-is-elloraui",
    question: "What is ElloraUI?",
    answer:
      "ElloraUI is a monochrome component library for React 19 and Tailwind CSS v4. Every component is typed, accessible and built on the same semantic tokens — install it as a package or copy the source into your project.",
  },
  {
    id: "free-components",
    question: "Are ElloraUI components free?",
    answer:
      "Yes. ElloraUI is free for all today, with no account or payment required. The catalogue may add Pro-tier components later, but the free components stay free.",
  },
  {
    id: "install-a-component",
    question: "How do I install a component?",
    answer: (
      <>
        Run <code>pnpm dlx @elloraui/cli add button</code> to copy the
        component, its helpers and the token stylesheet into{" "}
        <code>components/ui</code>. You can also install{" "}
        <code>@elloraui/ui</code> as a package and import the stylesheet once.
      </>
    ),
  },
  {
    id: "customize-components",
    question: "Can I customize the components?",
    answer:
      "Yes. Copied components are ordinary source you can edit. If you install the package, override the semantic CSS variables — color, type, radius and motion — to change the system without touching component code.",
  },
  {
    id: "account-required",
    question: "Do I need an account to use ElloraUI?",
    answer:
      "No. You can browse the documentation, install the package and run the CLI without signing up. There is no payment step today.",
  },
  {
    id: "pro-components",
    question: "What are ElloraUI Pro Components?",
    answer:
      "ElloraUI Pro is an upcoming tier of premium components. It has not shipped yet, and the current free components will stay free. There are no release dates or prices to share yet.",
  },
  {
    id: "nextjs",
    question: "Will the components work with Next.js?",
    answer: (
      <>
        Yes. The components are standard React with no framework-specific
        adapter, and this site is built with Next.js. You&apos;ll need React 19
        and Tailwind CSS v4 as listed in the installation guide, and interactive
        primitives carry their own <code>&quot;use client&quot;</code>{" "}
        boundaries where needed.
      </>
    ),
  },
  {
    id: "documentation",
    question: "Where can I find documentation?",
    answer: (
      <>
        Start at the{" "}
        <Link href="/docs" className={linkClassName}>
          documentation
        </Link>
        {"."} Installation, the CLI, theming and every component each have a
        dedicated page with examples and source.
      </>
    ),
  },
];

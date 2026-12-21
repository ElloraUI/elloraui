import type { Metadata } from "next";
import Link from "next/link";

import { ArrowUpRight } from "lucide-react";

import { Container } from "@/components/layout";
import { Footer, Navbar } from "@/components/navigation";

export const metadata: Metadata = {
  title: "Roadmap",
  description:
    "What is available in ElloraUI today, what is in progress and what is planned next.",
};

interface RoadmapItem {
  title: string;
  description: string;
  meta?: string;
}

const columns: {
  status: string;
  tone: "available" | "progress" | "planned";
  summary: string;
  items: RoadmapItem[];
}[] = [
  {
    status: "Available",
    tone: "available",
    summary: "Shipped and usable today.",
    items: [
      {
        title: "Component registry",
        description:
          "78 free components across 11 categories with typed props, variants and accessible interaction patterns.",
        meta: "78 components",
      },
      {
        title: "Documentation",
        description:
          "Installation, usage, variants, props and accessibility notes for every component.",
        meta: "88 pages",
      },
      {
        title: "Copy-and-own CLI",
        description:
          "Resolve a component and its shared helpers from the registry, then write real source into your repo.",
        meta: "@elloraui/cli",
      },
      {
        title: "Search and theming",
        description:
          "Command-menu search across components and guides, plus light and dark themes with CSS tokens.",
        meta: "⌘K",
      },
      {
        title: "Template and block previews",
        description:
          "Live interface previews assembled from the same components you can install.",
        meta: "Preview",
      },
      {
        title: "Block source",
        description:
          "Copyable block compositions for the hero, authentication, settings and search patterns shown on the Blocks page.",
        meta: "8 blocks",
      },
      {
        title: "npm package 0.3.0",
        description:
          "ESM and CommonJS builds, TypeScript declarations and a Tailwind v4 stylesheet for teams that prefer a dependency.",
        meta: "@elloraui/ui",
      },
      {
        title: "Component test suite",
        description:
          "Interaction and accessibility tests across the component library, plus end-to-end CLI tests.",
        meta: "Vitest + node:test",
      },
    ],
  },
  {
    status: "In progress",
    tone: "progress",
    summary: "Being built and validated now.",
    items: [
      {
        title: "Template source",
        description:
          "Distribution of the dashboard, authentication and settings templates through the registry.",
        meta: "Next",
      },
    ],
  },
  {
    status: "Planned",
    tone: "planned",
    summary: "Researched, not yet started.",
    items: [
      {
        title: "More form primitives",
        description:
          "Combobox, date picker and command menu — the gaps that appear in real forms.",
        meta: "Components",
      },
      {
        title: "Figma library",
        description:
          "The same tokens and components mirrored in a Figma source file.",
        meta: "Design",
      },
      {
        title: "Additional templates",
        description:
          "Billing, onboarding and documentation layouts, built from the registry.",
        meta: "Templates",
      },
      {
        title: "Community examples",
        description:
          "A curated collection of interfaces built with ElloraUI by other teams.",
        meta: "Community",
      },
    ],
  },
];

const toneClasses = {
  available: "bg-success",
  progress: "bg-foreground",
  planned: "bg-line-strong",
} as const;

export default function RoadmapPage() {
  return (
    <>
      <Navbar />
      <main>
        <section className="border-b border-line">
          <Container size="xl">
            <div className="py-20 lg:py-28">
              <p className="flex items-center gap-2.5 text-xs font-medium uppercase tracking-[0.18em] text-faint">
                <span className="h-px w-8 bg-line-strong" />
                Roadmap
              </p>

              <h1 className="mt-6 max-w-2xl text-balance text-display-hero font-medium tracking-[-0.05em] text-foreground">
                What exists. What&apos;s next.{" "}
                <span className="italic">No theater.</span>
              </h1>

              <p className="mt-6 max-w-xl text-lg leading-[1.75] text-muted">
                A public accounting of the work. Available means you can use it
                today; in progress means it is being built and tested; planned
                means it is on the list, not on the shelf.
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-5 text-sm text-muted">
                <span className="font-mono text-[11px] text-faint">
                  Updated December 2026
                </span>
                <Link
                  href="https://github.com/shivamx64/elloraui/issues"
                  target="_blank"
                  rel="noreferrer"
                  className="group inline-flex items-center gap-1.5 font-medium text-foreground"
                >
                  Request a component
                  <ArrowUpRight className="size-3.5 text-faint transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                </Link>
              </div>
            </div>
          </Container>
        </section>

        <Container size="xl" className="py-16 lg:py-20">
          <div className="grid gap-12 lg:grid-cols-3 lg:gap-10">
            {columns.map((column) => (
              <section key={column.status}>
                <div className="flex items-center gap-2.5 border-b border-line pb-4">
                  <span
                    className={`size-2 rounded-full ${toneClasses[column.tone]}`}
                    aria-hidden="true"
                  />
                  <h2 className="text-sm font-medium uppercase tracking-[0.16em] text-foreground">
                    {column.status}
                  </h2>
                  <span className="ml-auto font-mono text-[11px] text-faint">
                    {column.items.length.toString().padStart(2, "0")}
                  </span>
                </div>

                <p className="mt-4 text-sm text-muted">{column.summary}</p>

                <ul className="mt-7 space-y-7">
                  {column.items.map((item) => (
                    <li key={item.title}>
                      <div className="flex items-baseline justify-between gap-4">
                        <h3 className="text-sm font-medium tracking-tight text-foreground">
                          {item.title}
                        </h3>
                        {item.meta && (
                          <span className="shrink-0 font-mono text-[10px] text-faint">
                            {item.meta}
                          </span>
                        )}
                      </div>
                      <p className="mt-1.5 text-sm leading-6 text-muted">
                        {item.description}
                      </p>
                    </li>
                  ))}
                </ul>
              </section>
            ))}
          </div>

          <div className="mt-16 rounded-xl border border-line bg-soft p-6">
            <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-faint">
              How to read this
            </p>
            <p className="mt-2 max-w-3xl text-sm leading-6 text-muted">
              We do not mark something as available until it works end to end.
              Previews are labeled as previews. Commands shown in the
              documentation match the CLI. If a link or a command does not work,
              that is a bug — report it on GitHub.
            </p>
          </div>
        </Container>
      </main>
      <Footer />
    </>
  );
}

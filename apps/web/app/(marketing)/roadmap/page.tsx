import type { Metadata } from "next";
import Link from "next/link";

import { ArrowUpRight } from "lucide-react";

import { Container } from "@/components/layout";
import { Footer, Navbar } from "@/components/navigation";
import { ResourcesHero, ResourcesNav } from "@/components/resources";
import { JsonLd } from "@/components/seo/json-ld";
import { blocks } from "@/config/blocks";
import { componentCategories, components } from "@/config/registry";
import { siteConfig } from "@/config/site";
import { resourcesMeta } from "@/content.generated/resources-meta";
import { latestRelease } from "@/lib/catalog";
import { formatIsoDate } from "@/lib/date";
import { breadcrumbJsonLd, buildPageMetadata, webPageJsonLd } from "@/lib/seo";
import { getPages } from "@/lib/source";

const description =
  "What is available in ElloraUI today, what is in progress and what is planned next. Counts are derived from the registry, documentation and resource library.";

export const metadata: Metadata = buildPageMetadata({
  title: "Roadmap",
  description,
  path: "/roadmap",
  keywords: [
    "ElloraUI roadmap",
    "React component library roadmap",
    "ElloraUI upcoming components",
  ],
});

interface RoadmapItem {
  title: string;
  description: string;
  meta?: string;
}

function buildColumns(): {
  status: string;
  tone: "available" | "progress" | "planned";
  summary: string;
  items: RoadmapItem[];
}[] {
  const docPageCount = getPages().length;

  return [
    {
      status: "Available",
      tone: "available",
      summary: "Shipped and usable today.",
      items: [
        {
          title: "Component registry",
          description: `${components.length} free components across ${componentCategories.length} categories with typed props, variants and accessible interaction patterns.`,
          meta: `${components.length} components`,
        },
        {
          title: "Documentation",
          description:
            "Installation, usage, variants, props and accessibility notes for every component.",
          meta: `${docPageCount} pages`,
        },
        {
          title: "Resources library",
          description:
            "Guides, recipes and reference covering accessibility, token architecture, motion, the CLI and component keyboard contracts.",
          meta: `${resourcesMeta.length} articles`,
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
            "Command-menu search across components, docs and resources, plus light and dark themes with CSS tokens.",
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
          meta: `${blocks.length} blocks`,
        },
        {
          title: `npm package ${latestRelease}`,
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
          title: "New component release",
          description:
            "Six new components and four physics upgrades are in the working tree and going through release validation.",
          meta: "Unreleased",
        },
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
}

const toneClasses = {
  available: "bg-success",
  progress: "bg-foreground",
  planned: "bg-line-strong",
} as const;

export default function RoadmapPage() {
  const columns = buildColumns();
  const latestUpdate = resourcesMeta
    .map((resource) => resource.updated)
    .filter(Boolean)
    .sort()
    .at(-1);

  const pageSchema = webPageJsonLd({
    name: "ElloraUI roadmap",
    description,
    path: "/roadmap",
    modifiedTime: latestUpdate,
  });

  const breadcrumb = breadcrumbJsonLd([
    { name: "Home", path: "/" },
    { name: "Roadmap", path: "/roadmap" },
  ]);

  return (
    <>
      <JsonLd data={pageSchema} id="roadmap-jsonld" />
      <JsonLd data={breadcrumb} id="roadmap-breadcrumb-jsonld" />

      <Navbar />
      <ResourcesNav />

      <main id="main-content" tabIndex={-1} className="outline-none">
        <ResourcesHero
          eyebrow="Roadmap"
          size="hero"
          title={
            <>
              What exists. What&apos;s next.{" "}
              <span className="italic">No theater.</span>
            </>
          }
          description="A public accounting of the work. Available means you can use it today; in progress means it is being built and tested; planned means it is on the list, not on the shelf."
          meta={
            <>
              {latestUpdate && (
                <span className="font-mono text-[11px] uppercase tracking-[0.12em] text-faint">
                  Updated{" "}
                  <time dateTime={latestUpdate}>
                    {formatIsoDate(latestUpdate)}
                  </time>
                </span>
              )}
              <Link
                href={`${siteConfig.links.github}/issues`}
                target="_blank"
                rel="noreferrer"
                className="group inline-flex min-h-11 items-center gap-1.5 font-medium text-foreground lg:min-h-8"
              >
                Request a component
                <ArrowUpRight
                  aria-hidden="true"
                  className="size-3.5 text-faint transition-transform duration-base ease-out motion-reduce:transition-none motion-safe:group-hover:-translate-y-0.5 motion-safe:group-hover:translate-x-0.5"
                />
              </Link>
            </>
          }
        />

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

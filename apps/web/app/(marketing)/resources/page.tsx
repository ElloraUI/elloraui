import type { Metadata } from "next";
import Link from "next/link";

import { ArrowUpRight, FileText } from "lucide-react";

import { Container } from "@/components/layout";
import { Footer, Navbar } from "@/components/navigation";
import {
  ResourceCategoryCard,
  ResourceProductCard,
  ResourcesHero,
  ResourcesNav,
} from "@/components/resources";
import { JsonLd } from "@/components/seo/json-ld";
import { resourceProductLinks } from "@/config/resources";
import {
  formatResourceDate,
  getResourceLibrary,
  latestResourceUpdate,
  totalResourceCount,
} from "@/lib/resources";
import { buildPageMetadata, collectionPageJsonLd } from "@/lib/seo";

const description =
  "Guides, recipes and reference for building with ElloraUI: accessibility checklists, semantic token architecture, motion rules, composed interface recipes and lookup tables for the CLI, physics helpers and keyboard contracts.";

export const metadata: Metadata = buildPageMetadata({
  title: "Resources",
  description,
  path: "/resources",
  keywords: [
    "ElloraUI resources",
    "React accessibility guide",
    "design tokens guide",
    "React component recipes",
    "ElloraUI CLI reference",
  ],
});

export default function ResourcesPage() {
  const library = getResourceLibrary();
  const totalMinutes = library.reduce(
    (sum, group) => sum + group.totalMinutes,
    0
  );
  const updated = formatResourceDate(latestResourceUpdate);

  const jsonLd = collectionPageJsonLd({
    name: "ElloraUI Resources",
    description,
    path: "/resources",
    items: library.flatMap((group) =>
      group.items.map((item) => ({
        name: item.title,
        path: item.url,
        description: item.description,
      }))
    ),
  });

  return (
    <>
      <JsonLd data={jsonLd} id="resources-jsonld" />

      <Navbar />
      <ResourcesNav />

      <main id="main-content" tabIndex={-1} className="outline-none">
        <ResourcesHero
          eyebrow="Resources"
          size="xl"
          title={
            <>
              Guides, recipes and <span className="italic">reference.</span>
            </>
          }
          description="Practical writing for teams building with ElloraUI: how to make interactive components accessible, theme them with semantic tokens, keep motion honest and look up the exact CLI, motion and keyboard contracts."
          meta={
            <>
              <span className="font-mono text-[11px] uppercase tracking-[0.12em] text-faint">
                {totalResourceCount} articles
              </span>
              <span
                aria-hidden="true"
                className="size-1 rounded-full bg-line-strong"
              />
              <span>{library.length} formats</span>
              <span
                aria-hidden="true"
                className="size-1 rounded-full bg-line-strong"
              />
              <span>{totalMinutes} min of reading</span>
              {updated && (
                <>
                  <span
                    aria-hidden="true"
                    className="size-1 rounded-full bg-line-strong"
                  />
                  <span>
                    Updated{" "}
                    <time dateTime={latestResourceUpdate}>{updated}</time>
                  </span>
                </>
              )}
            </>
          }
        />

        <Container size="xl" className="py-14 lg:py-20">
          <section aria-labelledby="library-heading">
            <div className="flex flex-wrap items-end justify-between gap-6">
              <div>
                <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-faint">
                  Library
                </p>
                <h2
                  id="library-heading"
                  className="mt-3 max-w-xl text-display-sm font-medium tracking-[-0.03em] text-foreground"
                >
                  Start with the format that fits the problem.
                </h2>
              </div>

              <p className="max-w-sm text-sm leading-6 text-muted">
                Every article is written against the shipped components and
                reviewed in both themes. No placeholder APIs, no invented
                commands.
              </p>
            </div>

            <div className="mt-8 grid gap-4 lg:grid-cols-3">
              {library.map((group) => (
                <ResourceCategoryCard
                  key={group.category.id}
                  category={group.category}
                  items={group.items}
                  totalMinutes={group.totalMinutes}
                />
              ))}
            </div>
          </section>

          <section
            aria-labelledby="product-heading"
            className="mt-16 border-t border-line pt-12"
          >
            <div className="flex flex-wrap items-end justify-between gap-6">
              <div>
                <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-faint">
                  Product
                </p>
                <h2
                  id="product-heading"
                  className="mt-3 max-w-xl text-display-sm font-medium tracking-[-0.03em] text-foreground"
                >
                  Documentation, release notes and roadmap.
                </h2>
              </div>

              <p className="max-w-sm text-sm leading-6 text-muted">
                The reference material that changes with each release, kept
                beside the library so you do not have to hunt for it.
              </p>
            </div>

            <div className="mt-8 grid gap-4 md:grid-cols-3">
              {resourceProductLinks.map((link) => (
                <ResourceProductCard key={link.id} link={link} />
              ))}
            </div>
          </section>

          <section
            aria-labelledby="plain-text-heading"
            className="mt-12 rounded-2xl border border-line bg-soft/50 p-6 sm:p-8"
          >
            <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
              <div className="max-w-2xl">
                <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-faint">
                  Plain text
                </p>
                <h2
                  id="plain-text-heading"
                  className="mt-2 text-lg font-medium tracking-[-0.015em] text-foreground"
                >
                  Reading with a script or an agent?
                </h2>
                <p className="mt-2 text-sm leading-6 text-muted">
                  The library is exported as Markdown for LLM tools and search
                  pipelines: a compact index at <code>/llms.txt</code> and the
                  docs guides, blocks and every resource article in{" "}
                  <code>/llms-full.txt</code>.
                </p>
              </div>

              <div className="flex shrink-0 flex-wrap items-center gap-3">
                <a
                  href="/llms.txt"
                  className="inline-flex min-h-11 items-center gap-2 rounded-lg bg-accent px-4 text-sm font-medium text-accent-foreground transition-opacity duration-fast ease-out hover:opacity-90"
                >
                  <FileText className="size-4" aria-hidden="true" />
                  Open llms.txt
                </a>
                <Link
                  href="/llms-full.txt"
                  className="group inline-flex min-h-11 items-center gap-2 rounded-lg border border-line bg-surface px-4 text-sm font-medium text-foreground transition-colors duration-fast ease-out hover:border-line-strong"
                >
                  Full export
                  <ArrowUpRight
                    aria-hidden="true"
                    className="size-4 text-faint transition-transform duration-base ease-out motion-reduce:transition-none motion-safe:group-hover:-translate-y-0.5 motion-safe:group-hover:translate-x-0.5"
                  />
                </Link>
              </div>
            </div>
          </section>
        </Container>
      </main>

      <Footer />
    </>
  );
}

import type { Metadata } from "next";
import Link from "next/link";

import { ArrowUpRight } from "lucide-react";

import { Container } from "@/components/layout";
import {
  BlockDetail,
  BlockPreview,
  LazyPreview,
} from "@/components/marketing/blocks";
import { Footer, Navbar } from "@/components/navigation";
import {
  blockCategoryOrder,
  blocks,
  categorySlug,
  type BlockEntry,
  type BlockCategory,
} from "@/config/blocks";
import { getBlockCode } from "@/lib/blocks";
import { siteConfig } from "@/config/site";

export const metadata: Metadata = {
  title: "Blocks",
  description:
    "Composed interface sections built with ElloraUI — animated hero openings, authentication, settings, stats and search. Preview the block, inspect the source, install it with the CLI.",
  keywords: [
    "React blocks",
    "animated hero",
    "Next.js sections",
    "Tailwind blocks",
    "ElloraUI blocks",
  ],
  alternates: {
    canonical: "/blocks",
  },
  openGraph: {
    type: "website",
    url: `${siteConfig.url}/blocks`,
    title: "Blocks — ElloraUI",
    description:
      "Composed interface sections built with ElloraUI. Four animated hero openings, plus authentication, settings, stats and search.",
    siteName: siteConfig.name,
    images: [
      {
        url: siteConfig.ogImage,
        width: 1200,
        height: 630,
        alt: "ElloraUI blocks — composed sections you can own.",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Blocks — ElloraUI",
    description:
      "Composed interface sections built with ElloraUI. Preview, inspect and install.",
    images: [siteConfig.ogImage],
  },
};

interface BlocksPageProps {
  searchParams: Promise<{
    category?: string | string[];
    block?: string | string[];
  }>;
}

function first(value: string | string[] | undefined): string | undefined {
  return Array.isArray(value) ? value[0] : value;
}

interface BlockCardProps {
  block: BlockEntry;
  href: string;
}

function BlockCard({ block, href }: BlockCardProps) {
  return (
    <article className="group relative flex h-full flex-col overflow-hidden rounded-2xl border border-line bg-surface transition-[border-color,box-shadow] duration-300 hover:border-line-strong hover:shadow-[0_20px_48px_-32px_rgba(10,10,11,0.22)] focus-within:border-line-strong focus-within:ring-2 focus-within:ring-foreground focus-within:ring-offset-2 focus-within:ring-offset-background">
      <div
        aria-hidden="true"
        className="pointer-events-none relative h-80 overflow-hidden border-b border-line bg-background"
      >
        <LazyPreview className="h-full">
          <BlockPreview slug={block.slug} compact />
        </LazyPreview>
        <div className="absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-surface to-transparent" />
      </div>

      <div className="flex flex-1 flex-col p-5">
        <div className="flex items-center justify-between gap-3">
          <span className="rounded-full border border-line bg-soft px-2 py-0.5 text-[10px] font-medium uppercase tracking-[0.14em] text-muted">
            {block.category}
          </span>
          <span className="font-mono text-[10px] text-faint">
            v{block.addedIn}
          </span>
        </div>

        <h3 className="mt-4 text-lg font-medium tracking-[-0.02em] text-foreground">
          <Link
            href={href}
            className="rounded-sm outline-none after:absolute after:inset-0 after:rounded-2xl"
          >
            {block.name}
          </Link>
        </h3>

        <p className="mt-2 text-sm leading-6 text-muted">{block.description}</p>

        <span className="mt-5 inline-flex items-center gap-1.5 text-xs font-medium text-muted transition-colors group-hover:text-foreground">
          Open block
          <ArrowUpRight
            aria-hidden="true"
            className="size-3.5 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
          />
        </span>
      </div>
    </article>
  );
}

function CategoryPill({
  href,
  active,
  children,
}: {
  href: string;
  active: boolean;
  children: React.ReactNode;
}) {
  return (
    <Link
      href={href}
      aria-current={active ? "page" : undefined}
      className={[
        "inline-flex items-center gap-2 rounded-full border px-3 py-1.5 text-xs font-medium transition-colors",
        active
          ? "border-foreground bg-foreground text-background"
          : "border-line bg-surface text-muted hover:border-line-strong hover:text-foreground",
      ].join(" ")}
    >
      {children}
    </Link>
  );
}

export default async function BlocksPage({ searchParams }: BlocksPageProps) {
  const params = await searchParams;
  const rawCategory = first(params.category)?.toLowerCase();
  const selectedSlug = first(params.block);

  const categories = blockCategoryOrder
    .map((category: BlockCategory) => ({
      category,
      count: blocks.filter((block) => block.category === category).length,
    }))
    .filter((item) => item.count > 0);

  const activeCategory =
    categories.find((item) => categorySlug(item.category) === rawCategory)
      ?.category ?? null;
  const hasUnknownCategory = Boolean(rawCategory && !activeCategory);

  const visibleBlocks = hasUnknownCategory
    ? []
    : activeCategory
      ? blocks.filter((block) => block.category === activeCategory)
      : blocks;

  const selectedBlock =
    !hasUnknownCategory && selectedSlug
      ? blocks.find(
          (block) =>
            block.slug === selectedSlug &&
            (!activeCategory || block.category === activeCategory)
        )
      : undefined;

  const heroCount = blocks.filter((block) => block.category === "Hero").length;
  const categoryQuery = activeCategory
    ? `category=${categorySlug(activeCategory)}&`
    : "";
  const allHref = activeCategory
    ? `/blocks?category=${categorySlug(activeCategory)}#blocks-grid`
    : "/blocks#blocks-grid";

  return (
    <>
      <Navbar />

      <main id="main-content" tabIndex={-1} className="outline-none">
        <section className="border-b border-line">
          <Container size="xl">
            <div className="py-20 lg:py-28">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <p className="flex items-center gap-2.5 text-xs font-medium uppercase tracking-[0.18em] text-faint">
                  <span className="h-px w-8 bg-line-strong" />
                  Blocks
                </p>
                <p className="font-mono text-[11px] text-faint">
                  {blocks.length} blocks · {heroCount} hero
                </p>
              </div>

              <h1 className="mt-6 max-w-3xl text-balance text-display-hero font-medium tracking-[-0.05em] text-foreground">
                The patterns you build{" "}
                <span className="italic">twice.</span>
              </h1>

              <p className="mt-6 max-w-2xl text-lg leading-[1.75] text-muted">
                Composed interface sections built from the same tokens as the
                rest of ElloraUI. Preview the motion, read the source, then
                copy the composition and make it yours.
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-3">
                <Link
                  href="/docs/blocks"
                  className="inline-flex items-center gap-1.5 rounded-full border border-line bg-surface px-3 py-1.5 text-xs font-medium text-muted transition-colors hover:border-line-strong hover:text-foreground"
                >
                  Block docs
                  <ArrowUpRight aria-hidden="true" className="size-3.5" />
                </Link>
                <span className="inline-flex items-center gap-2 rounded-full border border-line bg-soft px-3 py-1.5 text-xs font-medium text-muted">
                  <span
                    aria-hidden="true"
                    className="size-1.5 rounded-full bg-foreground/70"
                  />
                  Four new hero blocks
                </span>
              </div>
            </div>
          </Container>
        </section>

        <Container size="xl">
          <nav aria-label="Filter blocks by category" className="border-b border-line py-4">
            <div className="flex flex-wrap items-center gap-2">
              <CategoryPill href="/blocks#blocks-grid" active={!rawCategory}>
                All
                <span className="font-mono text-[10px] opacity-70">
                  {blocks.length}
                </span>
              </CategoryPill>

              {categories.map(({ category, count }) => (
                <CategoryPill
                  key={category}
                  href={`/blocks?category=${categorySlug(category)}#blocks-grid`}
                  active={activeCategory === category}
                >
                  {category}
                  <span className="font-mono text-[10px] opacity-70">
                    {count}
                  </span>
                </CategoryPill>
              ))}
            </div>
          </nav>

          {selectedBlock && (
            <BlockDetail
              block={selectedBlock}
              code={getBlockCode(selectedBlock)}
              closeHref={allHref}
            />
          )}

          <section
            id="blocks-grid"
            aria-labelledby="blocks-grid-heading"
            className="scroll-mt-24 py-10 lg:py-12"
          >
            <h2 id="blocks-grid-heading" className="sr-only">
              {activeCategory ? `${activeCategory} blocks` : "All blocks"}
            </h2>

            {visibleBlocks.length > 0 ? (
              <div className="grid gap-5 md:grid-cols-2">
                {visibleBlocks.map((block) => (
                  <BlockCard
                    key={block.slug}
                    block={block}
                    href={`/blocks?${categoryQuery}block=${block.slug}#block-detail`}
                  />
                ))}
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-line-strong bg-soft/40 px-6 py-20 text-center">
                <p className="text-sm font-medium text-foreground">
                  No blocks in this category yet.
                </p>
                <p className="mt-2 max-w-sm text-sm leading-6 text-muted">
                  New compositions land here first. In the meantime, browse
                  every block that already ships.
                </p>
                <Link
                  href="/blocks#blocks-grid"
                  className="mt-6 inline-flex items-center gap-1.5 rounded-full border border-line bg-surface px-3 py-1.5 text-xs font-medium text-muted transition-colors hover:border-line-strong hover:text-foreground"
                >
                  View all blocks
                  <ArrowUpRight aria-hidden="true" className="size-3.5" />
                </Link>
              </div>
            )}
          </section>
        </Container>
      </main>

      <Footer />
    </>
  );
}

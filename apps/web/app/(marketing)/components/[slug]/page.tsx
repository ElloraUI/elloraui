import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import { ChevronRight } from "lucide-react";

import { DocsPageHeader } from "@/components/docs/layout/docs-page-header";
import { DocsPagination } from "@/components/docs/layout/docs-pagination";
import { resetHeadingSlugger } from "@/components/docs/mdx";
import { CatalogHeader } from "@/components/marketing/catalog/catalog-header";
import { CatalogMobileNav } from "@/components/marketing/catalog/catalog-mobile-nav";
import { CatalogRail } from "@/components/marketing/catalog/catalog-rail";
import { CatalogSidebar } from "@/components/marketing/catalog/catalog-sidebar";
import { Footer, Navbar } from "@/components/navigation";

import {
  getComponentBySlug,
  getComponents,
  type ComponentEntry,
} from "@/config/registry";
import {
  getComponentGroups,
  totalCategories,
  totalComponents,
} from "@/lib/catalog";
import { getMDXComponents } from "@/lib/mdx";
import { getPage } from "@/lib/source";

interface ComponentPageProps {
  params: Promise<{
    slug: string;
  }>;
}

function categorySlug(category: string): string {
  return category.toLowerCase().replace(/\s+/g, "-");
}

/**
 * Previous and next follow the catalogue's display order (category, then
 * name), not the content directory order. Component docs stay inside the
 * catalogue instead of walking into unrelated documentation sections.
 */
function getCatalogNeighbors(slug: string) {
  const items = getComponentGroups().flatMap((group) => group.items);
  const index = items.findIndex((item) => item.slug === slug);

  return {
    previous: index > 0 ? items[index - 1] : null,
    next: index >= 0 && index < items.length - 1 ? items[index + 1] : null,
  };
}

function headerLink(component: ComponentEntry | null) {
  if (!component) return undefined;

  return {
    title: component.name,
    href: component.href,
  };
}

function paginationLink(component: ComponentEntry | null) {
  if (!component) return null;

  return {
    url: component.href,
    data: { title: component.name },
  };
}

export function generateStaticParams() {
  return getComponents().map((component) => ({
    slug: component.slug,
  }));
}

export async function generateMetadata({
  params,
}: ComponentPageProps): Promise<Metadata> {
  const { slug } = await params;

  const doc =
    getPage(["components", slug]) ?? getPage(["cards", slug]);

  if (!doc) {
    return {};
  }

  return {
    title: doc.data.title,
    description: doc.data.description || undefined,
  };
}

export default async function ComponentPage({ params }: ComponentPageProps) {
  const { slug } = await params;

  const component = getComponentBySlug(slug);
  const doc = getPage(["components", slug]) ?? getPage(["cards", slug]);

  if (!component || !doc) {
    notFound();
  }

  const groups = getComponentGroups();
  const neighbors = getCatalogNeighbors(slug);

  const previous = headerLink(neighbors.previous);
  const next = headerLink(neighbors.next);
  const previousPage = paginationLink(neighbors.previous);
  const nextPage = paginationLink(neighbors.next);

  resetHeadingSlugger();

  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />

      <main id="main-content" tabIndex={-1} className="flex-1 outline-none">
        <div className="mx-auto w-full max-w-[1400px] px-6 lg:px-8">
          <CatalogHeader
            total={totalComponents}
            categories={totalCategories}
          />

          <div className="flex items-start gap-6 pb-24 pt-8 xl:gap-8">
            <aside
              aria-label="Component navigation"
              className="sticky top-12 hidden h-[calc(100dvh-3rem)] w-[216px] shrink-0 overflow-y-auto overscroll-contain scroll-area scroll-py-4 pb-10 [-webkit-overflow-scrolling:touch] lg:block"
            >
              <CatalogSidebar groups={groups} total={totalComponents} />
            </aside>

            <div className="min-w-0 flex-1">
              <div className="mb-6 lg:hidden">
                <CatalogMobileNav groups={groups} total={totalComponents} />
              </div>

              <article className="mx-auto w-full max-w-[820px]">
                <nav
                  aria-label="Breadcrumb"
                  className="flex flex-wrap items-center gap-1.5 text-[13px] text-faint"
                >
                  <Link
                    href="/components"
                    className="transition-colors hover:text-foreground"
                  >
                    Components
                  </Link>

                  <ChevronRight
                    className="h-3.5 w-3.5 text-line-strong"
                    aria-hidden="true"
                  />

                  <Link
                    href={`/components#category-${categorySlug(component.category)}`}
                    className="transition-colors hover:text-foreground"
                  >
                    {component.category}
                  </Link>

                  <ChevronRight
                    className="h-3.5 w-3.5 text-line-strong"
                    aria-hidden="true"
                  />

                  <span className="font-medium text-foreground">
                    {component.name}
                  </span>
                </nav>

                <div className="mt-6">
                  <DocsPageHeader
                    title={doc.data.title}
                    description={doc.data.description || undefined}
                    previous={previous}
                    next={next}
                  />

                  <doc.body components={getMDXComponents()} />

                  <DocsPagination
                    previous={previousPage}
                    next={nextPage}
                  />
                </div>
              </article>
            </div>

            <aside
              aria-label="Install"
              className="sticky top-12 hidden h-[calc(100dvh-3rem)] w-[192px] shrink-0 overflow-y-auto pb-10 no-scrollbar xl:block"
            >
              <CatalogRail />
            </aside>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}

import type { Metadata } from "next";

import { Footer, Navbar } from "@/components/navigation";
import { CatalogCategories } from "@/components/marketing/catalog/catalog-categories";
import { CatalogFilter } from "@/components/marketing/catalog/catalog-filter";
import { CatalogGrid } from "@/components/marketing/catalog/catalog-grid";
import { CatalogHashScroller } from "@/components/marketing/catalog/catalog-hash-scroller";
import { CatalogHero } from "@/components/marketing/catalog/catalog-hero";
import { CatalogIndex } from "@/components/marketing/catalog/catalog-index";
import { CatalogMobileNav } from "@/components/marketing/catalog/catalog-mobile-nav";
import { CatalogRail } from "@/components/marketing/catalog/catalog-rail";
import { CatalogSidebar } from "@/components/marketing/catalog/catalog-sidebar";
import { CatalogViewSwitcher } from "@/components/marketing/catalog/catalog-view-switcher";

import {
  getAlphabeticalGroups,
  getComponentGroups,
  getNewCount,
  getStarterComponent,
  latestRelease,
  totalComponents,
} from "@/lib/catalog";
import { parseCatalogView } from "@/lib/catalog-view";

interface ComponentsPageProps {
  searchParams: Promise<{
    view?: string | string[];
  }>;
}

export async function generateMetadata({
  searchParams,
}: ComponentsPageProps): Promise<Metadata> {
  const { view: rawView } = await searchParams;
  const view = parseCatalogView(rawView);

  return {
    title: "Components",
    description:
      "Browse the ElloraUI component library: typed React components with keyboard behavior, visible focus, and documentation for every state.",
    alternates: {
      canonical: "/components",
    },
    ...(view === "catalog"
      ? {}
      : { robots: { index: false, follow: true } }),
  };
}

export default async function ComponentsPage({
  searchParams,
}: ComponentsPageProps) {
  const { view: rawView } = await searchParams;
  const view = parseCatalogView(rawView);

  const groups = getComponentGroups();
  const starter = getStarterComponent();

  return (
    <>
      <Navbar />

      <main id="main-content" tabIndex={-1} className="outline-none">
        <CatalogHashScroller />

        <div
          data-catalog-page
          className="mx-auto w-full max-w-[1400px] px-6 lg:px-8"
        >
          <CatalogHero
            total={totalComponents}
            newCount={getNewCount()}
            latestRelease={latestRelease}
            starter={starter}
          />

          <div className="flex items-start gap-6 pb-24 pt-8 xl:gap-8">
            <aside
              aria-label="Component navigation"
              className="sticky top-12 hidden h-[calc(100dvh-3rem)] w-[216px] shrink-0 overflow-y-auto overscroll-contain scroll-area scroll-py-4 pb-10 [-webkit-overflow-scrolling:touch] lg:block"
            >
              <CatalogSidebar
                groups={groups}
                total={totalComponents}
                activeView={view}
              />
            </aside>

            <div className="min-w-0 flex-1">
              <div className="mb-6 lg:hidden">
                <CatalogMobileNav
                  groups={groups}
                  total={totalComponents}
                  activeView={view}
                />
              </div>

              <CatalogFilter
                view={view}
                total={totalComponents}
                toolbar={<CatalogViewSwitcher view={view} />}
              >
                {view === "previews" ? (
                  <CatalogGrid groups={groups} />
                ) : view === "index" ? (
                  <CatalogIndex groups={getAlphabeticalGroups()} />
                ) : (
                  <CatalogCategories groups={groups} />
                )}
              </CatalogFilter>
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
    </>
  );
}

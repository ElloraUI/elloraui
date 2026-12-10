import type { Metadata } from "next";

import { Footer, Navbar } from "@/components/navigation";
import { CatalogGrid } from "@/components/marketing/catalog/catalog-grid";
import { CatalogHeader } from "@/components/marketing/catalog/catalog-header";
import { CatalogMobileNav } from "@/components/marketing/catalog/catalog-mobile-nav";
import { CatalogRail } from "@/components/marketing/catalog/catalog-rail";
import { CatalogSidebar } from "@/components/marketing/catalog/catalog-sidebar";

import {
  getComponentGroups,
  totalCategories,
  totalComponents,
} from "@/lib/catalog";

export const metadata: Metadata = {
  title: "Components",
  description:
    "Browse the ElloraUI component catalog: typed React primitives with keyboard behavior, visible focus, and documentation for every state.",
};

export default function ComponentsPage() {
  const groups = getComponentGroups();

  return (
    <>
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:start-4 focus:top-3 focus:z-toast focus:rounded-md focus:bg-foreground focus:px-3 focus:py-2 focus:text-sm focus:font-medium focus:text-background"
      >
        Skip to components
      </a>

      <Navbar />

      <main id="main-content" tabIndex={-1} className="outline-none">
        <div className="mx-auto w-full max-w-[1400px] px-6 lg:px-8">
          <CatalogHeader
            total={totalComponents}
            categories={totalCategories}
          />

          <div className="flex items-start gap-6 pb-24 pt-8 xl:gap-8">
            <aside
              aria-label="Component navigation"
              className="sticky top-12 hidden h-[calc(100dvh-3rem)] w-[216px] shrink-0 overflow-y-auto pb-10 no-scrollbar lg:block"
            >
              <CatalogSidebar groups={groups} total={totalComponents} />
            </aside>

            <div className="min-w-0 flex-1">
              <div className="mb-6 lg:hidden">
                <CatalogMobileNav groups={groups} total={totalComponents} />
              </div>

              <CatalogGrid groups={groups} />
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

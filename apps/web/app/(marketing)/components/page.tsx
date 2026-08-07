import type { Metadata } from "next";

import { CatalogHeader } from "@/components/marketing/catalog/catalog-header";
import { Container } from "@/components/layout";

import { Footer, Navbar } from "@/components/navigation";

import { componentCategories, components } from "@/config/registry";

export const metadata: Metadata = {
  title: "Components",
  description:
    "The ElloraUI catalog — production-ready React components that are typed, accessible and free.",
};

export default function ComponentsPage() {
  const freeCount = components.filter((c) => c.tier === "free").length;

  return (
    <>
      <Navbar />
      <main>
        <CatalogHeader total={components.length} free={freeCount} />

        <Container size="xl" className="py-20">
          <div className="space-y-20">
            {componentCategories.map((category) => {
              const items = components.filter(
                (component) => component.category === category
              );

              if (items.length === 0) {
                return null;
              }

              return (
                <section key={category}>
                  <div className="flex items-end justify-between gap-6 border-b border-line pb-4">
                    <h2 className="text-sm font-medium uppercase tracking-[0.16em] text-faint">
                      {category}
                    </h2>
                    <p className="font-mono text-xs text-faint">
                      {String(items.length).padStart(2, "0")}
                    </p>
                  </div>

                  <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                    {items.map((component) => (
                      <a
                        key={component.slug}
                        href={component.href}
                        className="group relative flex flex-col justify-between gap-6 overflow-hidden rounded-xl border border-line bg-surface p-6 transition-colors duration-200 hover:border-line-strong"
                      >
                        <div>
                          <div className="flex items-center justify-between gap-3">
                            <span className="font-mono text-xs text-faint">
                              {component.command}
                            </span>

                            <span className="inline-flex items-center rounded-full border border-line bg-soft px-2 py-0.5 text-[10px] font-medium uppercase tracking-[0.1em] text-muted">
                              {component.tier === "free" ? "free" : "pro"}
                            </span>
                          </div>

                          <h3 className="mt-6 text-lg font-medium tracking-[-0.02em] text-foreground">
                            {component.name}
                          </h3>

                          <p className="mt-2 text-sm leading-6 text-muted">
                            {component.description}
                          </p>
                        </div>

                        <div className="flex items-center justify-between">
                          <span className="text-xs text-faint">
                            {component.keywords.slice(0, 3).join(" · ")}
                          </span>

                          <span
                            aria-hidden="true"
                            className="text-sm text-faint transition-all duration-200 group-hover:translate-x-0.5 group-hover:text-foreground"
                          >
                            →
                          </span>
                        </div>
                      </a>
                    ))}
                  </div>
                </section>
              );
            })}
          </div>
        </Container>
      </main>
      <Footer />
    </>
  );
}
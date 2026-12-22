import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { Container } from "@/components/layout";
import { Footer, Navbar } from "@/components/navigation";
import {
  ResourceArticleList,
  ResourceBreadcrumb,
  ResourceCrossNav,
  ResourcesHero,
  ResourcesNav,
} from "@/components/resources";
import { JsonLd } from "@/components/seo/json-ld";
import {
  getResourceCategory,
  isResourceCategoryId,
  resourceCategories,
} from "@/config/resources";
import {
  formatResourceDate,
  getCategorySummary,
} from "@/lib/resources";
import {
  breadcrumbJsonLd,
  buildPageMetadata,
  collectionPageJsonLd,
} from "@/lib/seo";

interface ResourceCategoryPageProps {
  params: Promise<{
    category: string;
  }>;
}

export const dynamicParams = false;

export function generateStaticParams() {
  return resourceCategories.map((category) => ({ category: category.id }));
}

export async function generateMetadata({
  params,
}: ResourceCategoryPageProps): Promise<Metadata> {
  const { category: categoryParam } = await params;
  const category = getResourceCategory(categoryParam);

  if (!category) {
    return { title: "Resource not found" };
  }

  return buildPageMetadata({
    title: category.title,
    description: category.description,
    path: category.href,
    keywords: [
      `ElloraUI ${category.title.toLowerCase()}`,
      "React components",
      "accessibility",
      category.summary,
    ],
  });
}

export default async function ResourceCategoryPage({
  params,
}: ResourceCategoryPageProps) {
  const { category: categoryParam } = await params;

  if (!isResourceCategoryId(categoryParam)) {
    notFound();
  }

  const summary = getCategorySummary(categoryParam);

  if (!summary) {
    notFound();
  }

  const { category, items, count, totalMinutes, updated } = summary;
  const title = `${category.title} — ElloraUI Resources`;
  const updatedLabel = formatResourceDate(updated);

  const breadcrumb = breadcrumbJsonLd([
    { name: "Resources", path: "/resources" },
    { name: category.title, path: category.href },
  ]);

  const collection = collectionPageJsonLd({
    name: title,
    description: category.description,
    path: category.href,
    items: items.map((item) => ({
      name: item.title,
      path: item.url,
      description: item.description,
    })),
  });

  return (
    <>
      <JsonLd data={breadcrumb} id="resources-breadcrumb-jsonld" />
      <JsonLd data={collection} id="resources-collection-jsonld" />

      <Navbar />
      <ResourcesNav />

      <main id="main-content" tabIndex={-1} className="outline-none">
        <ResourcesHero
          breadcrumb={
            <ResourceBreadcrumb
              items={[
                { label: "Resources", href: "/resources" },
                { label: category.title },
              ]}
            />
          }
          eyebrow={`Resources / ${category.title}`}
          size="lg"
          title={category.title}
          description={category.description}
          meta={
            <>
              <span className="font-mono text-[11px] uppercase tracking-[0.12em] text-faint">
                {String(count).padStart(2, "0")}{" "}
                {count === 1 ? "article" : "articles"}
              </span>
              <span
                aria-hidden="true"
                className="size-1 rounded-full bg-line-strong"
              />
              <span>{totalMinutes} min total</span>
              {updated && (
                <>
                  <span
                    aria-hidden="true"
                    className="size-1 rounded-full bg-line-strong"
                  />
                  <span>
                    Updated <time dateTime={updated}>{updatedLabel}</time>
                  </span>
                </>
              )}
            </>
          }
        />

        <Container size="lg" className="py-12 lg:py-16">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-faint">
                All {category.title.toLowerCase()}
              </p>
              <h2 className="mt-2 text-display-sm font-medium tracking-[-0.03em] text-foreground">
                In this collection
              </h2>
            </div>

            <p className="max-w-xs text-sm leading-6 text-muted">
              Ordered as a reading path. Every article states its scope up
              front.
            </p>
          </div>

          <div className="mt-8">
            <ResourceArticleList
              items={items}
              label={`${category.title} articles`}
            />
          </div>

          <ResourceCrossNav currentCategoryId={category.id} />
        </Container>
      </main>

      <Footer />
    </>
  );
}

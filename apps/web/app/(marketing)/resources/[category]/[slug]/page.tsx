import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import {
  ArrowLeft,
  ArrowUpRight,
  ChevronDown,
  Clock,
} from "lucide-react";

import { DocsTOC } from "@/components/docs/layout/docs-toc";
import { resetHeadingSlugger } from "@/components/docs/mdx";
import { Footer, Navbar } from "@/components/navigation";
import {
  ResourceBreadcrumb,
  ResourceCopyButton,
  ResourceCrossNav,
  ResourcePagination,
  ResourceSidebar,
  ResourcesNav,
  resourceCategoryIcons,
} from "@/components/resources";
import { JsonLd } from "@/components/seo/json-ld";
import { getResourceCategory } from "@/config/resources";
import { siteConfig } from "@/config/site";
import {
  formatResourceDate,
  getResource,
  getResourceNeighbors,
  getResourceSidebarGroups,
  getResourceSummaries,
} from "@/lib/resources";
import {
  articleJsonLd,
  breadcrumbJsonLd,
  buildPageMetadata,
} from "@/lib/seo";
import { getMDXComponents } from "@/lib/mdx";

interface ResourceArticlePageProps {
  params: Promise<{
    category: string;
    slug: string;
  }>;
}

export const dynamicParams = false;

export function generateStaticParams() {
  return getResourceSummaries().map((item) => ({
    category: item.category,
    slug: item.slug,
  }));
}

export async function generateMetadata({
  params,
}: ResourceArticlePageProps): Promise<Metadata> {
  const { category: categoryParam, slug } = await params;
  const category = getResourceCategory(categoryParam);
  const article = category ? getResource(category.id, slug) : undefined;

  if (!category || !article) {
    return { title: "Resource not found" };
  }

  return buildPageMetadata({
    title: article.title,
    description: article.description,
    path: article.url,
    type: "article",
    modifiedTime: article.updated || undefined,
    section: category.title,
    keywords: [
      category.title.toLowerCase(),
      "ElloraUI",
      "React",
      "accessibility",
      ...article.title.toLowerCase().split(/\s+/).slice(0, 4),
    ],
  });
}

export default async function ResourceArticlePage({
  params,
}: ResourceArticlePageProps) {
  const { category: categoryParam, slug } = await params;
  const category = getResourceCategory(categoryParam);
  const article = category ? getResource(category.id, slug) : undefined;

  if (!category || !article) {
    notFound();
  }

  const neighbors = getResourceNeighbors(article);
  const sidebarGroups = getResourceSidebarGroups();
  const CategoryIcon = resourceCategoryIcons[category.id];
  const updatedLabel = formatResourceDate(article.updated);
  const sourceUrl = `${siteConfig.links.github}/blob/main/${article.source}`;

  // The heading slugger is module-scoped; reset before every render so ids
  // match the table of contents even across concurrent page renders.
  resetHeadingSlugger();

  const breadcrumb = breadcrumbJsonLd([
    { name: "Resources", path: "/resources" },
    { name: category.title, path: category.href },
    { name: article.title, path: article.url },
  ]);

  const articleSchema = articleJsonLd({
    title: article.title,
    description: article.description,
    path: article.url,
    category: category.title,
    categoryPath: category.href,
    updated: article.updated || undefined,
    wordCount: article.wordCount,
    readingMinutes: article.readingTime,
  });

  return (
    <>
      <JsonLd data={articleSchema} id="resource-article-jsonld" />
      <JsonLd data={breadcrumb} id="resource-breadcrumb-jsonld" />

      <Navbar />
      <ResourcesNav />

      <main id="main-content" tabIndex={-1} className="outline-none">
        <div className="mx-auto flex w-full max-w-[1400px] items-start gap-8 px-6 lg:px-8 xl:gap-10">
          <aside className="sticky top-16 hidden h-[calc(100vh-4rem)] w-[232px] shrink-0 overflow-y-auto py-10 no-scrollbar lg:block">
            <ResourceSidebar groups={sidebarGroups} />
          </aside>

          <div className="min-w-0 flex-1">
            <details className="group mx-auto w-full max-w-[760px] border-b border-line py-4 lg:hidden">
              <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between rounded-lg border border-line bg-surface px-3 py-2 text-[13.5px] font-medium text-foreground [&::-webkit-details-marker]:hidden">
                Browse resources
                <ChevronDown
                  aria-hidden="true"
                  className="size-4 text-faint transition-transform duration-base ease-out group-open:rotate-180 motion-reduce:transition-none"
                />
              </summary>

              <div className="mt-4 max-h-[60vh] overflow-y-auto pb-2 no-scrollbar">
                <ResourceSidebar groups={sidebarGroups} />
              </div>
            </details>

            <article className="mx-auto w-full max-w-[760px] py-10">
              <ResourceBreadcrumb
                items={[
                  { label: "Resources", href: "/resources" },
                  { label: category.title, href: category.href },
                  { label: article.title },
                ]}
              />

              <header className="mt-5">
                <Link
                  href={category.href}
                  className="inline-flex min-h-11 items-center gap-2 rounded-md font-mono text-[11px] uppercase tracking-[0.14em] text-faint transition-colors duration-fast ease-out hover:text-foreground lg:min-h-8"
                >
                  <CategoryIcon className="size-3.5" aria-hidden="true" />
                  {category.title}
                </Link>

                <h1 className="mt-2 text-balance text-display-md font-medium tracking-[-0.035em] text-foreground">
                  {article.title}
                </h1>

                <p className="mt-4 text-lg leading-8 text-muted">
                  {article.description}
                </p>

                <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-b border-line pb-6">
                  <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-muted">
                    <span className="inline-flex items-center gap-1.5">
                      <Clock className="size-4 text-faint" aria-hidden="true" />
                      {article.readingTime} min read
                    </span>

                    {article.updated && (
                      <span>
                        Updated{" "}
                        <time dateTime={article.updated}>{updatedLabel}</time>
                      </span>
                    )}
                  </div>

                  <ResourceCopyButton
                    title={article.title}
                    description={article.description}
                  />
                </div>
              </header>

              <div data-resource-body>
                <article.body components={getMDXComponents()} />
              </div>

              <footer className="mt-16 border-t border-line pt-8">
                <ResourcePagination
                  previous={neighbors.previous}
                  next={neighbors.next}
                />

                <div className="mt-6 flex flex-wrap items-center justify-between gap-4 text-sm">
                  <Link
                    href={category.href}
                    className="inline-flex min-h-11 items-center gap-1.5 rounded-md text-muted transition-colors duration-fast ease-out hover:text-foreground"
                  >
                    <ArrowLeft className="size-3.5" aria-hidden="true" />
                    All {category.title.toLowerCase()}
                  </Link>

                  <a
                    href={sourceUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="group inline-flex min-h-11 items-center gap-1.5 rounded-md text-muted transition-colors duration-fast ease-out hover:text-foreground"
                  >
                    View source
                    <ArrowUpRight
                      aria-hidden="true"
                      className="size-3.5 text-faint transition-transform duration-base ease-out motion-reduce:transition-none motion-safe:group-hover:-translate-y-0.5 motion-safe:group-hover:translate-x-0.5"
                    />
                  </a>
                </div>

                <ResourceCrossNav currentCategoryId={category.id} />
              </footer>
            </article>
          </div>

          <aside className="sticky top-16 hidden h-[calc(100vh-4rem)] w-[200px] shrink-0 overflow-y-auto py-10 no-scrollbar xl:block">
            <DocsTOC />
          </aside>
        </div>
      </main>

      <Footer />
    </>
  );
}

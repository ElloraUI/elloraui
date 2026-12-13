import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { DocsBreadcrumb } from "@/components/docs/layout/docs-breadcrumb";
import {
  DocsPageHeader,
  type DocsNavLink,
} from "@/components/docs/layout/docs-page-header";
import { DocsPagination } from "@/components/docs/layout/docs-pagination";
import { resetHeadingSlugger } from "@/components/docs/mdx";
import { getMDXComponents } from "@/lib/mdx";
import { getNeighbors, getPage, getPages } from "@/lib/source";

interface DocsPageProps {
  params: Promise<{
    slug?: string[];
  }>;
}

const defaultSlug = ["getting-started", "introduction"];

export const dynamicParams = true;

export function generateStaticParams() {
  // Component and card docs render under `/components/[slug]`; the old
  // `/docs/...` routes redirect there.
  return getPages()
    .filter(
      (page) => page.slug[0] !== "components" && page.slug[0] !== "cards"
    )
    .map((page) => ({
      slug: page.slug,
    }));
}

export async function generateMetadata({
  params,
}: DocsPageProps): Promise<Metadata> {
  const { slug = defaultSlug } = await params;

  const page = getPage(slug);

  if (!page) {
    return {};
  }

  return {
    title: page.data.title,
    description: page.data.description || undefined,
  };
}

function toNavLink(
  page: { url: string; data: { title: string } } | null | undefined
): DocsNavLink | undefined {
  if (!page) return undefined;

  return {
    title: page.data.title,
    href: page.url,
  };
}

export default async function DocsPage({ params }: DocsPageProps) {
  const { slug } = await params;

  const resolvedSlug = slug?.length ? slug : defaultSlug;

  const page = getPage(resolvedSlug);

  if (!page) {
    notFound();
  }

  const neighbors = getNeighbors(page.slug);

  resetHeadingSlugger();

  return (
    <article>
      <DocsBreadcrumb />

      <div className="mt-6">
        <DocsPageHeader
          title={page.data.title}
          description={page.data.description || undefined}
          previous={toNavLink(neighbors.previous)}
          next={toNavLink(neighbors.next)}
        />

        <page.body components={getMDXComponents()} />

        <DocsPagination previous={neighbors.previous} next={neighbors.next} />
      </div>
    </article>
  );
}
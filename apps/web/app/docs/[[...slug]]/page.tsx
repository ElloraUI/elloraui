import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { getComponentBySlug } from "@/config/registry";

import { DocsBreadcrumb } from "@/components/docs/layout/docs-breadcrumb";
import { DocsPageHeader } from "@/components/docs/layout/docs-page-header";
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
  return getPages().map((page) => ({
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

export default async function DocsPage({
  params,
}: DocsPageProps) {
  const { slug } = await params;

  const resolvedSlug = slug?.length ? slug : defaultSlug;

  const page = getPage(resolvedSlug);

  if (!page) {
    notFound();
  }

  const isComponentPage = resolvedSlug[0] === "components";

  const component = isComponentPage
    ? getComponentBySlug(resolvedSlug[resolvedSlug.length - 1] ?? "")
    : undefined;

  const neighbors = getNeighbors(page.slug);

  resetHeadingSlugger();

  return (
    <article>
      <DocsBreadcrumb />

      <div className="mt-8">
        <DocsPageHeader
          title={page.data.title}
          description={page.data.description || undefined}
          category={component?.category}
          tier={component?.tier}
        />

        <page.body components={getMDXComponents()} />

        <DocsPagination previous={neighbors.previous} next={neighbors.next} />
      </div>
    </article>
  );
}
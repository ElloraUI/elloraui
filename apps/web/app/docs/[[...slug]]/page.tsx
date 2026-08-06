import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { DocsLayout } from "@/components/docs/layout";
import { DocsPagination } from "@/components/docs/layout/docs-pagiantion";
import { getMDXComponents } from "@/lib/mdx";
import {
  getNeighbors,
  getPage,
  getPages,
} from "@/lib/source";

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

  const neighbors = getNeighbors(page.slug);

  return (
    <DocsLayout>
      <header className="mb-10 space-y-3">
        <h1 className="text-4xl font-bold tracking-tight">
          {page.data.title}
        </h1>

        {page.data.description && (
          <p className="text-lg text-neutral-600">
            {page.data.description}
          </p>
        )}
      </header>

      <page.body components={getMDXComponents()} />

      <DocsPagination
        previous={neighbors.previous}
        next={neighbors.next}
      />
    </DocsLayout>
  );
}
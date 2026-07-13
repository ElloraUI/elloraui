import { notFound } from "next/navigation";

import { DocsLayout } from "@/components/docs/layout";
import { getMDXComponents } from "@/lib/mdx";
import {
  getNeighbors,
  getPage,
} from "@/lib/source";

interface DocsPageProps {
  params: Promise<{
    slug?: string[];
  }>;
}

export default async function DocsPage({
  params,
}: DocsPageProps) {
  const { slug = ["getting-started", "introduction"] } =
    await params;

  const page = getPage(slug);

  if (!page) {
    notFound();
  }

  const neighbors = getNeighbors(slug);

  return (
    <DocsLayout currentPath={page.url}>
      <article className="mx-auto max-w-4xl">
        <header className="mb-10 space-y-3">
          <h1 className="text-4xl font-bold tracking-tight">
            {page.data.title}
          </h1>

          <p className="text-lg text-neutral-600">
            {page.data.description}
          </p>
        </header>

        <page.data.body
          components={getMDXComponents()}
        />

        <div className="mt-20 flex justify-between border-t border-neutral-200 pt-8">
          <div>
            {neighbors.previous && (
              <>
                <p className="text-xs uppercase tracking-wide text-neutral-500">
                  Previous
                </p>

                <a
                  href={neighbors.previous.url}
                  className="mt-2 block font-medium hover:underline"
                >
                  {neighbors.previous.data.title}
                </a>
              </>
            )}
          </div>

          <div className="text-right">
            {neighbors.next && (
              <>
                <p className="text-xs uppercase tracking-wide text-neutral-500">
                  Next
                </p>

                <a
                  href={neighbors.next.url}
                  className="mt-2 block font-medium hover:underline"
                >
                  {neighbors.next.data.title}
                </a>
              </>
            )}
          </div>
        </div>
      </article>
    </DocsLayout>
  );
} 
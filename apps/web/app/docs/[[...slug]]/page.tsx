import { notFound } from "next/navigation";
import { MDXRemote } from "next-mdx-remote/rsc";

import { getDocBySlug } from "@/lib/docs";
import { useMDXComponents } from "@/components/docs/mdx";

interface PageProps {
  params: Promise<{
    slug?: string[];
  }>;
}

export default async function DocsPage({
  params,
}: PageProps) {
  const { slug = ["getting-started", "introduction"] } =
    await params;

  const doc = getDocBySlug(slug);

  if (!doc) {
    notFound();
  }

  return (
    <article className="prose prose-neutral max-w-none">
      <MDXRemote
        source={doc.content}
        components={useMDXComponents({})}
      />
    </article>
  );
}
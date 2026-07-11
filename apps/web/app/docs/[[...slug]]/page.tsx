import { notFound } from "next/navigation";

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

  if (!slug) {
    notFound();
  }

  return (
    <article className="mx-auto max-w-4xl py-12">
      <h1 className="text-5xl font-bold">
        {slug.join(" / ")}
      </h1>

      <p className="mt-6 text-neutral-600">
        Documentation content will be rendered here.
      </p>
    </article>
  );
}
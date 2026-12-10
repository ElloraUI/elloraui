import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { CatalogPreview } from "@/components/marketing/catalog/catalog-preview";

import { getComponentBySlug } from "@/config/registry";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Poster preview",
  robots: {
    index: false,
    follow: false,
  },
};

interface PosterPageProps {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ theme?: string }>;
}

export default async function PosterPage({
  params,
  searchParams,
}: PosterPageProps) {
  if (process.env.NODE_ENV === "production") {
    notFound();
  }

  const { slug } = await params;
  const { theme } = await searchParams;
  const component = getComponentBySlug(slug);

  if (!component) {
    notFound();
  }

  return (
    <div className={theme === "dark" ? "dark" : undefined}>
      <div className="h-dvh w-dvw overflow-hidden bg-background">
        <CatalogPreview slug={slug} />
      </div>
    </div>
  );
}

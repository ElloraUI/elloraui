"use client";

import Image from "next/image";
import { useTheme } from "next-themes";
import { useState, useSyncExternalStore } from "react";

import type { ComponentCategory } from "@/config/registry";

import { CategoryIcon } from "./category-icon";

const emptySubscribe = () => () => {};

interface PosterImageProps {
  slug: string;
  category: ComponentCategory;
  priority?: boolean;
}

function PosterFallback({ category }: { category: ComponentCategory }) {
  return (
    <div className="flex h-full w-full flex-col items-center justify-center gap-1.5 bg-soft text-muted">
      <CategoryIcon category={category} className="size-4 text-faint" />
      <span className="text-[11px]">Preview unavailable</span>
    </div>
  );
}

function PosterContent({
  slug,
  theme,
  category,
  priority,
}: {
  slug: string;
  theme: "light" | "dark";
  category: ComponentCategory;
  priority: boolean;
}) {
  const [failed, setFailed] = useState(false);

  if (failed) {
    return <PosterFallback category={category} />;
  }

  return (
    <Image
      src={`/posters/${slug}-${theme}.png`}
      alt=""
      width={720}
      height={450}
      sizes="(min-width: 1280px) 33vw, (min-width: 640px) 45vw, 92vw"
      unoptimized
      priority={priority}
      onError={() => setFailed(true)}
      className="h-full w-full object-cover"
    />
  );
}

export function PosterImage({ slug, category, priority = false }: PosterImageProps) {
  const mounted = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false,
  );
  const { resolvedTheme } = useTheme();
  const theme = mounted && resolvedTheme === "dark" ? "dark" : "light";

  if (!mounted) {
    return <div aria-hidden="true" className="absolute inset-0 bg-soft" />;
  }

  return (
    <PosterContent
      key={`${slug}-${theme}`}
      slug={slug}
      theme={theme}
      category={category}
      priority={priority}
    />
  );
}

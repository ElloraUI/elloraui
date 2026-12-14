"use client";

import { lazy, Suspense } from "react";

const CatalogPreview = lazy(() =>
  import("./catalog-preview").then((module) => ({
    default: module.CatalogPreview,
  })),
);

interface LivePreviewProps {
  slug: string;
  /**
   * Card compositions are always available so the Cards category has a real
   * thumbnail even before hover. Other previews stay hover-only.
   */
  persistent?: boolean;
}

export function LivePreview({ slug, persistent = false }: LivePreviewProps) {
  return (
    <Suspense fallback={null}>
      <div
        inert={persistent ? undefined : true}
        aria-hidden={persistent ? undefined : true}
        data-slot="live-preview"
        className="pointer-events-none absolute inset-0 z-20 overflow-hidden bg-background"
      >
        {/* Posters are captured at 360×225. Render the live demo on the same
            canvas, then scale it to the card so nothing reflows on hover. */}
        <div
          className="absolute left-1/2 top-1/2 h-[225px] w-[360px] origin-top-left"
          style={{
            transform:
              "scale(calc(100cqw / 360px)) translate(-50%, -50%)",
          }}
        >
          <CatalogPreview slug={slug} />
        </div>
      </div>
    </Suspense>
  );
}

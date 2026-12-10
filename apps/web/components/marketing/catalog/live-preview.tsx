"use client";

import { lazy, Suspense } from "react";

const CatalogPreview = lazy(() =>
  import("./catalog-preview").then((module) => ({
    default: module.CatalogPreview,
  })),
);

export function LivePreview({ slug }: { slug: string }) {
  return (
    <Suspense fallback={null}>
      <div
        aria-hidden="true"
        inert
        data-slot="live-preview"
        className="pointer-events-none absolute inset-0 overflow-hidden bg-background"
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

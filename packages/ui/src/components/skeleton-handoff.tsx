"use client";

import * as React from "react";

import { Skeleton } from "./skeleton";
import { cn } from "../lib/cn";

export interface SkeletonHandoffProps
  extends React.HTMLAttributes<HTMLDivElement> {
  /** Show the skeleton while `true`; hand off to the content when `false`. */
  loading: boolean;
  /** Real content revealed after loading finishes. */
  children: React.ReactNode;
  /** Custom skeleton; defaults to a card with an avatar header and text lines. */
  skeleton?: React.ReactNode;
  /** Number of body lines in the default skeleton. */
  lines?: number;
  /** Polite announcement when loading starts. */
  loadingLabel?: string;
  /** Polite announcement when content is revealed. */
  loadedLabel?: string;
}

/**
 * SkeletonHandoff — swaps a skeleton placeholder for real content without a
 * layout jump.
 *
 * Both layers stay mounted in the same CSS grid cell, so the container
 * always reserves the taller of the two and never reflows on handoff. Only
 * opacity and a small `translateY` animate; the hidden layer is removed from
 * assistive tech (and made `inert` while loading), the container reports
 * `aria-busy`, and a polite live region announces the transition. Motion is
 * collapsed under `prefers-reduced-motion`.
 */
export const SkeletonHandoff = React.forwardRef<
  HTMLDivElement,
  SkeletonHandoffProps
>(function SkeletonHandoff(
  {
    loading,
    children,
    skeleton,
    lines = 3,
    loadingLabel = "Loading content",
    loadedLabel = "Content loaded",
    className,
    ...props
  },
  ref
) {
  const [announcement, setAnnouncement] = React.useState("");
  const wasLoadingRef = React.useRef(loading);

  React.useEffect(() => {
    if (wasLoadingRef.current === loading) return;
    wasLoadingRef.current = loading;
    setAnnouncement(loading ? loadingLabel : loadedLabel);
  }, [loading, loadingLabel, loadedLabel]);

  const lineWidths = ["w-full", "w-11/12", "w-4/5", "w-2/3", "w-1/2"];

  const defaultSkeleton = (
    <div className="grid gap-3 rounded-xl border border-line bg-surface p-5">
      <div className="flex items-center gap-3">
        <Skeleton shape="circle" className="size-9 shrink-0" />
        <div className="grid flex-1 gap-2">
          <Skeleton shape="text" className="w-1/3" />
          <Skeleton shape="text" className="w-1/5" />
        </div>
      </div>
      {Array.from({ length: Math.max(1, Math.min(lines, 5)) }).map(
        (_, index) => (
          <Skeleton
            key={index}
            shape="text"
            className={lineWidths[index % lineWidths.length]}
          />
        )
      )}
    </div>
  );

  return (
    <div
      ref={ref}
      aria-busy={loading || undefined}
      data-state={loading ? "loading" : "ready"}
      className={cn("grid", className)}
      {...props}
    >
      <div
        aria-hidden="true"
        className={cn(
          "col-start-1 row-start-1 transition-[opacity,transform] duration-slow ease-out motion-reduce:transition-none",
          loading
            ? "translate-y-0 opacity-100"
            : "pointer-events-none -translate-y-1 opacity-0"
        )}
      >
        {skeleton ?? defaultSkeleton}
      </div>
      <div
        aria-hidden={loading || undefined}
        inert={loading || undefined}
        className={cn(
          "col-start-1 row-start-1 transition-[opacity,transform] duration-slow ease-out motion-reduce:transition-none",
          loading
            ? "pointer-events-none translate-y-1 select-none opacity-0"
            : "translate-y-0 opacity-100"
        )}
      >
        {children}
      </div>
      <span role="status" aria-live="polite" className="sr-only">
        {announcement}
      </span>
    </div>
  );
});

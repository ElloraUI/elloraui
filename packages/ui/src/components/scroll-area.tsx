import * as React from "react";

import { cn } from "../lib/cn";

/**
 * ScrollArea — a scrollable region with styled, unobtrusive scrollbars.
 *
 * The native scrollbar is hidden; a slim custom thumb is rendered via
 * `::-webkit-scrollbar` and `scrollbar-width` so it matches the design
 * tokens in every Chromium and Firefox version.
 *
 * - Must have a bounded height (or grow from a flex/grid parent).
 * - The inner viewport keeps native scrolling and keyboard behavior.
 * - When content fits, the thumb simply does not show.
 */

export interface ScrollAreaProps
  extends React.HTMLAttributes<HTMLDivElement> {
  orientation?: "vertical" | "horizontal" | "both";
}

export function ScrollArea({
  className,
  orientation = "vertical",
  children,
  ...props
}: ScrollAreaProps) {
  const scrollbarClass =
    orientation === "horizontal"
      ? "overflow-x-auto overflow-y-hidden"
      : orientation === "both"
        ? "overflow-auto"
        : "overflow-y-auto overflow-x-hidden";

  return (
    <div
      className={cn("scroll-area relative w-full", className)}
      {...props}
    >
      <div className={cn("h-full w-full", scrollbarClass)}>{children}</div>
    </div>
  );
}

export interface ScrollBarProps
  extends React.HTMLAttributes<HTMLDivElement> {
  orientation?: "vertical" | "horizontal";
}

export function ScrollBar({
  className,
  orientation = "vertical",
  ...props
}: ScrollBarProps) {
  return (
    <div
      aria-hidden="true"
      data-orientation={orientation}
      className={cn(
        "scroll-area-bar pointer-events-none",
        orientation === "vertical"
          ? "absolute right-1 top-1 h-[calc(100%-0.5rem)] w-1.5"
          : "absolute bottom-1 left-1 h-1.5 w-[calc(100%-0.5rem)]",
        className
      )}
      {...props}
    />
  );
}
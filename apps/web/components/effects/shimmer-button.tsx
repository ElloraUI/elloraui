"use client";

import type { ButtonHTMLAttributes } from "react";

import { cn } from "@/lib/cn";

export interface ShimmerButtonProps
  extends ButtonHTMLAttributes<HTMLButtonElement> {
  /** Sweep a highlight across the button on hover. */
  shimmer?: boolean;
}

/**
 * Solid primary action with a restrained highlight sweep. The sweep runs once
 * on hover, never on a loop, and is removed for reduced motion.
 */
export function ShimmerButton({
  children,
  className,
  shimmer = true,
  ...props
}: ShimmerButtonProps) {
  return (
    <button
      className={cn(
        "group/shimmer relative inline-flex h-11 select-none items-center justify-center overflow-hidden rounded-lg bg-foreground px-6 text-sm font-medium text-background outline-none transition-[background-color,transform,box-shadow] duration-200 hover:bg-foreground/90 focus-visible:ring-2 focus-visible:ring-foreground focus-visible:ring-offset-2 focus-visible:ring-offset-background active:scale-[0.98] disabled:pointer-events-none disabled:opacity-50",
        className
      )}
      {...props}
    >
      {shimmer && (
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-background/25 to-transparent transition-transform duration-700 ease-out group-hover/shimmer:translate-x-full motion-reduce:hidden"
        />
      )}

      <span className="relative z-10 inline-flex items-center gap-2">
        {children}
      </span>
    </button>
  );
}

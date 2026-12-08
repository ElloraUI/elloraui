import type { HTMLAttributes } from "react";

import { cn } from "@/lib/cn";

export interface GridBackgroundProps extends HTMLAttributes<HTMLDivElement> {
  variant?: "grid" | "dots";
  size?: number;
  fade?: "radial" | "bottom" | "none";
}

/**
 * Decorative grid or dot wash. It is intentionally presentational: mark it
 * `aria-hidden` internally and keep it behind the content with `-z-10`.
 */
export function GridBackground({
  variant = "grid",
  size = 64,
  fade = "radial",
  className,
  style,
  ...props
}: GridBackgroundProps) {
  const backgroundImage =
    variant === "dots"
      ? "radial-gradient(circle, var(--line-strong) 1px, transparent 1px)"
      : "linear-gradient(to right, var(--line) 1px, transparent 1px), linear-gradient(to bottom, var(--line) 1px, transparent 1px)";

  return (
    <div
      aria-hidden="true"
      className={cn(
        "pointer-events-none absolute inset-0 -z-10",
        fade === "radial" && "mask-fade-edges",
        fade === "bottom" && "mask-fade-b",
        className
      )}
      style={{
        backgroundImage,
        backgroundSize: `${size}px ${size}px`,
        ...style,
      }}
      {...props}
    />
  );
}

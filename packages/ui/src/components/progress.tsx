import * as React from "react";

import { cva } from "../lib/variants";
import { cn } from "../lib/cn";

const progressVariants = cva(
  "relative w-full overflow-hidden rounded-full bg-soft",
  {
    variants: {
      size: {
        sm: "h-1.5",
        md: "h-2",
        lg: "h-2.5",
      },
    },
    defaultVariants: {
      size: "md",
    },
  }
);

interface ProgressProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Completed portion of `max`. Defaults to 0. */
  value?: number;
  /** Maximum value. Defaults to 100. */
  max?: number;
  /** When true, renders an indeterminate animated bar instead of `value`. */
  indeterminate?: boolean;
  /** Bar thickness. */
  size?: "sm" | "md" | "lg";
  /** Accessible label describing what the progress represents. */
  "aria-label"?: string;
}

function clamp(value: number, min: number, max: number): number {
  return Math.min(Math.max(value, min), max);
}

export function Progress({
  value = 0,
  max = 100,
  indeterminate = false,
  size = "md",
  className,
  role: roleProp,
  "aria-label": ariaLabel,
  ...props
}: ProgressProps) {
  const pct = max > 0 ? clamp((value / max) * 100, 0, 100) : 0;

  return (
    <div
      role={roleProp ?? "progressbar"}
      aria-label={ariaLabel}
      aria-valuemin={0}
      aria-valuemax={max}
      aria-valuenow={indeterminate ? undefined : Math.round(pct)}
      className={cn(progressVariants({ size }), className)}
      {...props}
    >
      <div
        className={cn(
          "h-full rounded-full bg-accent transition-[width] duration-base ease-out",
          indeterminate &&
            "animate-progress-indeterminate w-full rounded-none bg-none"
        )}
        style={
          indeterminate ? undefined : { width: `${pct}%` }
        }
        data-indeterminate={indeterminate || undefined}
      />
    </div>
  );
}

export { progressVariants };
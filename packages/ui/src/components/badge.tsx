import * as React from "react";

import { cva, type VariantProps } from "../lib/variants";
import { cn } from "../lib/cn";

/**
 * Badge — a compact status label. Monochrome by default; use `solid` for a
 * single high-emphasis tag and `outline` for quiet context.
 */

const badgeVariants = cva(
  [
    "inline-flex select-none items-center gap-1.5 whitespace-nowrap rounded-full font-medium",
    "transition-colors duration-base ease-standard",
  ].join(" "),
  {
    variants: {
      variant: {
        solid: "bg-accent text-accent-foreground",
        soft: "bg-soft text-foreground",
        outline: "border border-line-strong text-foreground",
        neutral: "border border-line bg-surface text-muted",
      },
      size: {
        sm: "px-2 py-px text-[11px]",
        md: "px-3 py-0.5 text-xs",
        lg: "px-3 py-1 text-[13px]",
      },
    },
    defaultVariants: {
      variant: "neutral",
      size: "md",
    },
  }
);

export interface BadgeProps
  extends React.HTMLAttributes<HTMLSpanElement>,
    VariantProps<typeof badgeVariants> {
  /** Renders a small status dot before the label. */
  dot?: boolean;
}

export function Badge({
  className,
  variant,
  size,
  dot,
  children,
  ...props
}: BadgeProps) {
  return (
    <span
      className={cn(badgeVariants({ variant, size }), className)}
      {...props}
    >
      {dot ? (
        <span
          aria-hidden="true"
          className="size-1.5 shrink-0 rounded-full bg-current opacity-70"
        />
      ) : null}
      {children}
    </span>
  );
}

export { badgeVariants };
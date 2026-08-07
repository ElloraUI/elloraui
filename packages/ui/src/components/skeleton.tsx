import * as React from "react";

import { cva, type VariantProps } from "../lib/variants";
import { cn } from "../lib/cn";

/**
 * Skeleton — a loading placeholder that flashes local contrast until real
 * content swaps in. Combine with `className` for exact dimensions.
 */

const skeletonVariants = cva("animate-pulse bg-soft-strong", {
  variants: {
    shape: {
      rect: "rounded-md",
      rounded: "rounded-lg",
      circle: "rounded-full",
      text: "h-3 rounded-sm",
    },
  },
  defaultVariants: {
    shape: "rect",
  },
});

export interface SkeletonProps
  extends React.HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof skeletonVariants> {
  /** Element to render. Defaults to `div`. */
  as?: React.ElementType;
}

export function Skeleton({
  as: Comp = "div",
  className,
  shape,
  style,
  ...props
}: SkeletonProps) {
  return (
    <Comp
      aria-hidden="true"
      className={cn(skeletonVariants({ shape }), className)}
      style={style}
      {...props}
    />
  );
}

export { skeletonVariants };
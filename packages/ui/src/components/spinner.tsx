import * as React from "react";

import { cva, type VariantProps } from "../lib/variants";
import { cn } from "../lib/cn";
import { motion } from "../lib/motion";

const spinnerVariants = cva("animate-spin text-current", {
  variants: {
    size: {
      xs: "size-3.5",
      sm: "size-4",
      md: "size-5",
      lg: "size-6",
      xl: "size-8",
    },
  },
  defaultVariants: {
    size: "md",
  },
});

export interface SpinnerProps
  extends React.SVGAttributes<SVGSVGElement>,
    VariantProps<typeof spinnerVariants> {
  /** Label announced while loading. Omit for decorative spinners. */
  label?: string;
}

/** A lightweight loading indicator. Reduces motion for `prefers-reduced-motion`. */
export function Spinner({
  className,
  size,
  label,
  style,
  ...props
}: SpinnerProps) {
  return (
    <span role={label ? "status" : undefined} aria-label={label}>
      <svg
        aria-hidden="true"
        className={cn(spinnerVariants({ size }), className)}
        style={{ animationDuration: `${motion.duration.slower / 1000}s`, ...style }}
        viewBox="0 0 24 24"
        fill="none"
        {...props}
      >
        <circle
          className="opacity-25"
          cx="12"
          cy="12"
          r="10"
          stroke="currentColor"
          strokeWidth="4"
        />
        <path
          className="opacity-90"
          fill="currentColor"
          d="M4 12a8 8 0 0 1 8-8v4a4 4 0 0 0-4 4H4z"
        />
      </svg>
    </span>
  );
}

export { spinnerVariants };
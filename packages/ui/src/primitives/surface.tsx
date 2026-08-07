import * as React from "react";

import { cva, type VariantProps } from "../lib/variants";
import { cn } from "../lib/cn";

const surfaceVariants = cva("", {
  variants: {
    elevation: {
      background: "bg-background text-foreground",
      surface: "bg-surface text-foreground",
      raised: "bg-raised text-foreground",
      soft: "bg-soft text-foreground",
      "soft-strong": "bg-soft-strong text-foreground",
      code: "bg-code text-code-foreground",
    },
    border: {
      none: "",
      hairline: "border border-line",
      strong: "border border-line-strong",
      top: "border-t border-line",
      bottom: "border-b border-line",
    },
    radius: {
      none: "rounded-none",
      sm: "rounded-sm",
      md: "rounded-md",
      lg: "rounded-lg",
      xl: "rounded-xl",
      "2xl": "rounded-2xl",
      full: "rounded-full",
    },
    shadow: {
      none: "",
      line: "shadow-line",
      grid: "shadow-grid",
      xs: "shadow-xs",
      sm: "shadow-sm",
      md: "shadow-md",
      lg: "shadow-lg",
      xl: "shadow-xl",
    },
  },
  defaultVariants: {
    elevation: "surface",
    border: "none",
    radius: "none",
    shadow: "none",
  },
});

export interface SurfaceProps
  extends React.HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof surfaceVariants> {}

export function Surface({
  className,
  elevation,
  border,
  radius,
  shadow,
  ...props
}: SurfaceProps) {
  return (
    <div
      className={cn(surfaceVariants({ elevation, border, radius, shadow }), className)}
      {...props}
    />
  );
}

export { surfaceVariants };
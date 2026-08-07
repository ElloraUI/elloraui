import * as React from "react";

import { cva, type VariantProps } from "../lib/variants";
import { cn } from "../lib/cn";

const iconWrapperVariants = cva(
  "inline-flex shrink-0 items-center justify-center",
  {
    variants: {
      size: {
        xs: "size-4",
        sm: "size-5",
        md: "size-6",
        lg: "size-8",
        xl: "size-10",
      },
      radius: {
        none: "rounded-none",
        sm: "rounded-sm",
        md: "rounded-md",
        lg: "rounded-lg",
        full: "rounded-full",
      },
      background: {
        none: "",
        soft: "bg-soft text-foreground",
        "soft-strong": "bg-soft-strong text-foreground",
        solid: "bg-accent text-accent-foreground",
        outline: "border border-line text-muted",
      },
    },
    defaultVariants: {
      size: "md",
      radius: "none",
      background: "none",
    },
  }
);

export interface IconWrapperProps
  extends React.HTMLAttributes<HTMLSpanElement>,
    VariantProps<typeof iconWrapperVariants> {}

export function IconWrapper({
  className,
  size,
  radius,
  background,
  ...props
}: IconWrapperProps) {
  return (
    <span
      className={cn(iconWrapperVariants({ size, radius, background }), className)}
      aria-hidden="true"
      {...props}
    />
  );
}

export { iconWrapperVariants };
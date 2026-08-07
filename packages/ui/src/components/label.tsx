import * as React from "react";

import { cva, type VariantProps } from "../lib/variants";
import { cn } from "../lib/cn";

const labelVariants = cva(
  "inline-flex select-none items-center gap-1.5 font-medium text-foreground",
  {
    variants: {
      size: {
        sm: "text-xs",
        md: "text-sm",
        lg: "text-base",
      },
    },
    defaultVariants: {
      size: "md",
    },
  }
);

export interface LabelProps
  extends React.LabelHTMLAttributes<HTMLLabelElement>,
    VariantProps<typeof labelVariants> {}

export function Label({
  className,
  size,
  ...props
}: LabelProps) {
  return (
    <label className={cn(labelVariants({ size }), className)} {...props} />
  );
}

export { labelVariants };
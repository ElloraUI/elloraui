import * as React from "react";

import { cva, type VariantProps } from "../lib/variants";
import { cn } from "../lib/cn";

const buttonGroupVariants = cva("inline-flex", {
  variants: {
    orientation: {
      horizontal: "items-center",
      vertical: "flex-col items-stretch",
    },
    attached: {
      false: "gap-2",
      // Adjacent borders collapse through negative margins; interior corners
      // flatten and the group reads as one segmented control.
      horizontal:
        "gap-0 [&>button]:-ml-px [&>button:first-child]:ml-0 [&>button]:rounded-none [&>button:first-child]:rounded-l-lg [&>button:last-child]:rounded-r-lg",
      vertical:
        "gap-0 [&>button]:-mt-px [&>button:first-child]:mt-0 [&>button]:rounded-none [&>button:first-child]:rounded-t-lg [&>button:last-child]:rounded-b-lg",
    },
  },
});

export interface ButtonGroupProps
  extends React.HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof buttonGroupVariants> {
  /** Accessible label for the group of related actions. */
  label?: string;
}

export function ButtonGroup({
  className,
  orientation = "horizontal",
  attached,
  label,
  ...props
}: ButtonGroupProps) {
  return (
    <div
      role="group"
      aria-label={label}
      className={cn(
        buttonGroupVariants({ orientation, attached }),
        className
      )}
      {...props}
    />
  );
}

export { buttonGroupVariants };
import * as React from "react";

import { cva, type VariantProps } from "../lib/variants";
import { cn } from "../lib/cn";
import { focusRingInset } from "../lib/focus-ring";

/**
 * CardBase — the lowest common denominator card: a raised surface with a
 * hairline border and consistent padding. Everything card-like in the system
 * builds on it (feature cards, list rows, previews, dialogs).
 */

const cardVariants = cva(
  ["rounded-lg border border-line bg-surface", "shadow-grid"],
  {
    variants: {
      variant: {
        static: "",
        interactive: cn(
          "transition-[border-color,box-shadow] duration-base ease-standard",
          "hover:border-line-strong hover:shadow-md",
          "cursor-pointer",
          focusRingInset
        ),
      },
      padding: {
        none: "",
        sm: "p-4",
        md: "p-6",
        lg: "p-8",
      },
    },
    defaultVariants: {
      variant: "static",
      padding: "md",
    },
  }
);

export interface CardProps
  extends React.HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof cardVariants> {}

export function Card({
  className,
  variant,
  padding,
  ...props
}: CardProps) {
  return (
    <div
      className={cn(cardVariants({ variant, padding }), className)}
      {...props}
    />
  );
}

export { cardVariants };
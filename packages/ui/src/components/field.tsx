import { cva } from "../lib/variants";
import { focusRing } from "../lib/focus-ring";

/**
 * Shared field chrome for text-like inputs (Input, Textarea, Select).
 * Keeps hit areas, type size and states consistent across all of them.
 */

export const fieldVariants = cva(
  [
    "w-full rounded-lg border bg-surface text-foreground",
    "outline-none",
    "transition-[border-color,background-color,box-shadow,color] duration-base ease-standard",
    focusRing,
    "placeholder:text-muted",
    "disabled:cursor-not-allowed disabled:opacity-50",
  ].join(" "),
  {
    variants: {
      size: {
        sm: "h-9 px-3 text-sm",
        md: "h-11 px-4 text-[15px]",
        lg: "h-12 px-4 text-base",
      },
      invalid: {
        true: "border-danger hover:border-danger",
        false: "border-line hover:border-line-strong",
      },
    },
    defaultVariants: {
      size: "md",
      invalid: false,
    },
  }
);
import * as React from "react";

import { type VariantProps } from "../lib/variants";
import { cn } from "../lib/cn";

import { fieldVariants } from "./field";

export type SelectSize = NonNullable<VariantProps<typeof fieldVariants>["size"]>;

export interface SelectProps
  extends Omit<React.SelectHTMLAttributes<HTMLSelectElement>, "size">,
    Pick<VariantProps<typeof fieldVariants>, "size" | "invalid"> {
  /** Inferred from `invalid`; pass explicitly to override. */
  "aria-invalid"?: boolean;
}

/**
 * Select — a styled native `<select>`, so keyboard support, form
 * submission and mobile pickers behave exactly like the platform expects.
 */
export const Select = React.forwardRef<HTMLSelectElement, SelectProps>(
  function Select(
    {
      className,
      size = "md",
      invalid = false,
      "aria-invalid": ariaInvalid,
      children,
      ...props
    },
    ref
  ) {
    return (
      <div className="relative w-full">
        <select
          ref={ref}
          className={cn(
            fieldVariants({ size, invalid }),
            "peer appearance-none pr-10",
            className
          )}
          aria-invalid={ariaInvalid ?? (invalid || undefined)}
          {...props}
        >
          {children}
        </select>

        <svg
          aria-hidden="true"
          viewBox="0 0 16 16"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.75"
          strokeLinecap="round"
          strokeLinejoin="round"
          className={cn(
            "pointer-events-none absolute right-3.5 top-1/2 size-4 -translate-y-1/2 text-faint transition-colors",
            "peer-focus:text-foreground"
          )}
        >
          <path d="M4 6.5 8 10.5l4-4" />
        </svg>
      </div>
    );
  }
);
import * as React from "react";

import {
  type VariantProps,
} from "../lib/variants";
import { cn } from "../lib/cn";

import { fieldVariants } from "./field";

export type InputSize = NonNullable<VariantProps<typeof fieldVariants>["size"]>;

export interface InputProps
  extends Omit<React.InputHTMLAttributes<HTMLInputElement>, "size">,
    Pick<VariantProps<typeof fieldVariants>, "size" | "invalid"> {
  /** Icon rendered before the text; sized and spaced for the hit area. */
  leadingIcon?: React.ReactNode;
  /** Icon rendered after the text; sized and spaced for the hit area. */
  trailingIcon?: React.ReactNode;
  /** Inferred from `invalid`; pass explicitly to override. */
  "aria-invalid"?: boolean;
}

const iconSlotClass =
  "pointer-events-none absolute top-1/2 flex -translate-y-1/2 items-center text-faint transition-colors";

export const Input = React.forwardRef<HTMLInputElement, InputProps>(
  function Input(
    {
      className,
      size = "md",
      invalid = false,
      leadingIcon,
      trailingIcon,
      "aria-invalid": ariaInvalid,
      ...props
    },
    ref
  ) {
    const classes = cn(
      fieldVariants({ size, invalid }),
      leadingIcon && "pl-10",
      trailingIcon && "pr-10",
      className
    );

    const input = (
      <input
        ref={ref}
        className={cn(classes, "peer")}
        aria-invalid={ariaInvalid ?? (invalid || undefined)}
        {...props}
      />
    );

    if (!leadingIcon && !trailingIcon) {
      return input;
    }

    return (
      <div className="relative w-full">
        {input}

        {leadingIcon ? (
          <span aria-hidden="true" className={cn(iconSlotClass, "left-3.5")}>
            {leadingIcon}
          </span>
        ) : null}

        {trailingIcon ? (
          <span aria-hidden="true" className={cn(iconSlotClass, "right-3.5")}>
            {trailingIcon}
          </span>
        ) : null}
      </div>
    );
  }
);
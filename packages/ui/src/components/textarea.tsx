import * as React from "react";

import {
  type VariantProps,
} from "../lib/variants";
import { cn } from "../lib/cn";

import { fieldVariants } from "./field";

export type TextareaSize = NonNullable<VariantProps<typeof fieldVariants>["size"]>;

export interface TextareaProps
  extends Omit<React.TextareaHTMLAttributes<HTMLTextAreaElement>, "size">,
    Pick<VariantProps<typeof fieldVariants>, "size" | "invalid"> {
  /** Inferred from `invalid`; pass explicitly to override. */
  "aria-invalid"?: boolean;
  /** Minimum height in rows before the textarea grows. Defaults to 4. */
  minRows?: number;
}

export const Textarea = React.forwardRef<HTMLTextAreaElement, TextareaProps>(
  function Textarea(
    {
      className,
      size = "md",
      invalid = false,
      minRows = 4,
      rows,
      style,
      "aria-invalid": ariaInvalid,
      ...props
    },
    ref
  ) {
    return (
      <textarea
        ref={ref}
        rows={rows ?? minRows}
        className={cn(
          fieldVariants({ size, invalid }),
          "h-auto min-h-0 resize-y py-2.5 leading-6",
          className
        )}
        style={style}
        aria-invalid={ariaInvalid ?? (invalid || undefined)}
        {...props}
      />
    );
  }
);
import * as React from "react";

import { cva, type VariantProps } from "../lib/variants";
import { cn } from "../lib/cn";

/**
 * Radio — native `<input type="radio">` under the hood. Complete groups with
 * a shared `name` and `type="radio"` semantics come for free.
 */

const radioVariants = cva(
  [
    "pointer-events-none flex shrink-0 items-center justify-center rounded-full",
    "border border-line-strong bg-surface",
    "transition-[border-color,box-shadow,background-color] duration-fast ease-out",
    "peer-focus-visible:outline-2 peer-focus-visible:outline-solid peer-focus-visible:outline-offset-2 peer-focus-visible:outline-foreground",
    "peer-hover:border-foreground",
    "peer-disabled:cursor-not-allowed peer-disabled:opacity-50",
    "data-[state=checked]:border-accent",
  ].join(" "),
  {
    variants: {
      size: {
        sm: "size-3.5",
        md: "size-4",
        lg: "size-5",
      },
    },
    defaultVariants: {
      size: "md",
    },
  }
);

export interface RadioProps
  extends Omit<
      React.InputHTMLAttributes<HTMLInputElement>,
      "size" | "type" | "checked" | "defaultChecked"
    >,
    VariantProps<typeof radioVariants> {
  checked?: boolean;
  defaultChecked?: boolean;
  /** Accessible label. Required when there is no visible text child. */
  "aria-label"?: string;
}

export const Radio = React.forwardRef<HTMLInputElement, RadioProps>(
  function Radio(
    {
      className,
      size = "md",
      checked,
      defaultChecked,
      onChange,
      children,
      ...props
    },
    ref
  ) {
    const isControlled = checked !== undefined;
    const [internalChecked, setInternalChecked] = React.useState<boolean>(
      defaultChecked ?? false
    );

    const resolvedChecked = isControlled ? Boolean(checked) : internalChecked;

    return (
      <label
        className={cn(
          "group/radio inline-flex cursor-pointer select-none items-center gap-2 disabled:cursor-not-allowed",
          className
        )}
      >
        <input
          ref={ref}
          type="radio"
          className="peer sr-only"
          checked={resolvedChecked}
          defaultChecked={isControlled ? undefined : defaultChecked}
          onChange={(event) => {
            if (!isControlled) {
              setInternalChecked(event.target.checked);
            }
            onChange?.(event);
          }}
          {...props}
        />

        <span
          className={radioVariants({ size })}
          data-state={resolvedChecked ? "checked" : "unchecked"}
        >
          <span
            aria-hidden="true"
            className={cn(
              "block rounded-full bg-accent transition-transform duration-fast ease-out",
              size === "lg" ? "size-2.5" : "size-2",
              resolvedChecked ? "scale-100" : "scale-0"
            )}
          />
        </span>

        {children ? (
          <span className="text-sm leading-6 text-muted">
            {children}
          </span>
        ) : null}
      </label>
    );
  }
);

export { radioVariants };
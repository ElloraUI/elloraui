import * as React from "react";

import { cva, type VariantProps } from "../lib/variants";
import { cn } from "../lib/cn";

/**
 * Checkbox — native `<input type="checkbox">` under the hood so forms,
 * autofill and screen readers behave natively. Supports checked, unchecked
 * and indeterminate states.
 */

type CheckboxState = "checked" | "unchecked" | "indeterminate";

const checkboxVariants = cva(
  [
    "pointer-events-none flex shrink-0 items-center justify-center rounded-[5px]",
    "border border-line-strong bg-surface text-accent-foreground",
    "transition-[background-color,border-color,opacity] duration-fast ease-out",
    "peer-focus-visible:outline-2 peer-focus-visible:outline-solid peer-focus-visible:outline-offset-2 peer-focus-visible:outline-foreground",
    "peer-hover:border-foreground",
    "peer-disabled:cursor-not-allowed peer-disabled:opacity-50",
    "data-[state=checked]:border-accent data-[state=checked]:bg-accent",
    "data-[state=indeterminate]:border-accent data-[state=indeterminate]:bg-accent",
  ].join(" "),
  {
    variants: {
      size: {
        sm: "size-3.5 rounded",
        md: "size-4",
        lg: "size-5",
      },
    },
    defaultVariants: {
      size: "md",
    },
  }
);

function CheckIcon({ size, state }: { size: string; state: CheckboxState }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.25"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={cn(
        "transition-opacity duration-fast",
        size,
        state === "checked" ? "opacity-100" : "opacity-0"
      )}
    >
      <path d={state === "indeterminate" ? "M3.5 8h9" : "M3 8.5l3.2 3.2L13 4.5"} />
    </svg>
  );
}

export interface CheckboxProps
  extends Omit<
      React.InputHTMLAttributes<HTMLInputElement>,
      "size" | "type" | "checked" | "defaultChecked"
    >,
    VariantProps<typeof checkboxVariants> {
  checked?: boolean;
  defaultChecked?: boolean;
  indeterminate?: boolean;
  /** Accessible label. Required when there is no visible text child. */
  "aria-label"?: string;
}

export const Checkbox = React.forwardRef<HTMLInputElement, CheckboxProps>(
  function Checkbox(
    {
      className,
      size = "md",
      checked,
      defaultChecked,
      indeterminate = false,
      onChange,
      children,
      ...props
    },
    ref
  ) {
    const inputRef = React.useRef<HTMLInputElement>(null);
    const isControlled = checked !== undefined;
    const [internalChecked, setInternalChecked] = React.useState<boolean>(
      defaultChecked ?? false
    );

    const resolvedChecked = isControlled ? Boolean(checked) : internalChecked;

    const state: CheckboxState = indeterminate
      ? "indeterminate"
      : resolvedChecked
        ? "checked"
        : "unchecked";

    React.useEffect(() => {
      if (inputRef.current) {
        inputRef.current.indeterminate = Boolean(indeterminate);
      }
    }, [indeterminate]);

    return (
      <label
        className={cn(
          "group/checkbox inline-flex cursor-pointer select-none items-center gap-2",
          "disabled:cursor-not-allowed",
          className
        )}
      >
        <input
          ref={(node) => {
            inputRef.current = node;
            if (typeof ref === "function") {
              ref(node);
            } else if (ref) {
              ref.current = node;
            }
          }}
          type="checkbox"
          className="peer sr-only"
          checked={isControlled ? resolvedChecked : undefined}
          defaultChecked={isControlled ? undefined : defaultChecked}
          onChange={(event) => {
            if (!isControlled) {
              setInternalChecked(event.target.checked);
            }
            onChange?.(event);
          }}
          {...props}
        />

        <span className={checkboxVariants({ size })} data-state={state}>
          <CheckIcon
            size={size === "lg" ? "size-3" : "size-2.5"}
            state={state}
          />
        </span>

        {children ? (
          <span className="text-sm leading-6 text-muted group-disabled:opacity-50">
            {children}
          </span>
        ) : null}
      </label>
    );
  }
);

export { checkboxVariants };
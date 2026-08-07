import * as React from "react";

import { cva, type VariantProps } from "../lib/variants";
import { cn } from "../lib/cn";
import { focusRing } from "../lib/focus-ring";
import { useControllableState } from "../lib/a11y";

/**
 * Switch — a binary toggle rendered as `role="switch"`, so it is operable by
 * keyboard and announced as a switch by assistive tech.
 */

const switchVariants = cva(
  [
    "relative inline-flex shrink-0 items-center rounded-full",
    "border border-line-strong bg-soft",
    "transition-[background-color,border-color] duration-fast ease-out",
    focusRing,
    "disabled:cursor-not-allowed disabled:opacity-50",
    "data-[state=checked]:border-accent data-[state=checked]:bg-accent",
  ].join(" "),
  {
    variants: {
      size: {
        sm: "h-5 w-9",
        md: "h-6 w-11",
        lg: "h-7 w-13",
      },
    },
    defaultVariants: {
      size: "md",
    },
  }
);

const thumbVariants = cva(
  [
    "pointer-events-none block rounded-full bg-background shadow-sm",
    "transition-transform duration-fast ease-out",
    "data-[state=checked]:translate-x-1",
  ].join(" "),
  {
    variants: {
      size: {
        sm: "mx-[3px] size-3.5 data-[state=checked]:translate-x-[16px]",
        md: "mx-[3px] size-4.5 data-[state=checked]:translate-x-[20px]",
        lg: "mx-[3px] size-5 data-[state=checked]:translate-x-[26px]",
      },
    },
    defaultVariants: {
      size: "md",
    },
  }
);

export interface SwitchProps
  extends Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, "size" | "type">,
    VariantProps<typeof switchVariants> {
  checked?: boolean;
  defaultChecked?: boolean;
  onCheckedChange?: (checked: boolean) => void;
  /** Accessible label. Required when there is no visible text child. */
  "aria-label"?: string;
}

export const Switch = React.forwardRef<HTMLButtonElement, SwitchProps>(
  function Switch(
    {
      className,
      size = "md",
      checked,
      defaultChecked = false,
      onCheckedChange,
      onClick,
      children,
      ...props
    },
    ref
  ) {
    const [state, setState] = useControllableState<boolean>({
      value: checked,
      defaultValue: defaultChecked,
      onChange: onCheckedChange,
    });

    return (
      <button
        ref={ref}
        type="button"
        role="switch"
        aria-checked={state}
        className={cn(switchVariants({ size }), className)}
        data-state={state ? "checked" : "unchecked"}
        onClick={(event) => {
          onClick?.(event);
          if (!event.defaultPrevented) {
            setState(!state);
          }
        }}
        {...props}
      >
        <span
          className={thumbVariants({ size })}
          data-state={state ? "checked" : "unchecked"}
        />
        {children}
      </button>
    );
  }
);

export { switchVariants, thumbVariants };
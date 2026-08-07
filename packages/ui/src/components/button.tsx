import * as React from "react";

import { cva, type VariantProps } from "../lib/variants";
import { cn } from "../lib/cn";
import { focusRing } from "../lib/focus-ring";

import { Spinner } from "./spinner";

const buttonVariants = cva(
  [
    "inline-flex select-none items-center justify-center gap-2 whitespace-nowrap",
    "rounded-lg font-medium",
    "transition-[background-color,color,border-color,opacity,box-shadow,transform] duration-base ease-standard",
    "active:scale-[0.985]",
    focusRing,
    "disabled:pointer-events-none disabled:opacity-50",
  ].join(" "),
  {
    variants: {
      variant: {
        primary:
          "bg-accent text-accent-foreground shadow-grid hover:opacity-90",
        secondary:
          "border border-line-strong bg-surface text-foreground hover:border-foreground",
        soft: "bg-soft text-foreground hover:bg-soft-strong",
        outline:
          "border border-line text-muted hover:border-line-strong hover:text-foreground",
        ghost: "text-muted hover:bg-soft hover:text-foreground",
        inverse:
          "bg-background text-foreground hover:opacity-90",
        danger: "bg-danger text-danger-foreground hover:opacity-90",
      },
      size: {
        xs: "h-8 rounded-md px-3 text-xs",
        sm: "h-9 px-4 text-sm",
        md: "h-10 px-5 text-sm",
        lg: "h-12 px-7 text-[15px]",
        icon: "size-10",
      },
    },
    defaultVariants: {
      variant: "primary",
      size: "md",
    },
  }
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  /** Render the children as the element itself (merges className/styles). */
  asChild?: boolean;
  /** Swaps the label for a spinner and marks the control busy. */
  loading?: boolean;
  /** Screen-reader label while loading. Only read when `loading` is true. */
  loadingLabel?: string;
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  function Button(
    {
      className,
      variant,
      size,
      asChild,
      loading = false,
      loadingLabel = "Loading",
      disabled,
      type = "button",
      children,
      ...props
    },
    ref
  ) {
    const classes = cn(buttonVariants({ variant, size }), className);
    const isDisabled = disabled || loading;

    if (asChild && React.isValidElement(children)) {
      const child = children as React.ReactElement<{
        className?: string;
        disabled?: boolean;
        "aria-busy"?: boolean;
      }>;

      return React.cloneElement(child, {
        className: cn(classes, child.props.className),
        "aria-busy": loading ? true : undefined,
        disabled: isDisabled ? true : undefined,
      });
    }

    return (
      <button
        ref={ref}
        type={type}
        className={classes}
        disabled={isDisabled}
        aria-busy={loading ? true : undefined}
        aria-label={loading ? loadingLabel : undefined}
        {...props}
      >
        {loading ? <Spinner size={size === "lg" ? "md" : "sm"} /> : children}
      </button>
    );
  }
);

export { buttonVariants };
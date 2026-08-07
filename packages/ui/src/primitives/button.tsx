import * as React from "react";

import { cva, type VariantProps } from "../lib/variants";
import { cn } from "../lib/cn";
import { focusRing } from "../lib/focus-ring";

const buttonBaseVariants = cva(
  [
    "inline-flex select-none items-center justify-center gap-2 whitespace-nowrap",
    "rounded-lg font-medium transition-[background-color,color,border-color,opacity,box-shadow]",
    "duration-base ease-standard",
    focusRing,
    "disabled:pointer-events-none disabled:opacity-50",
  ].join(" "),
  {
    variants: {
      variant: {
        primary: "bg-accent text-accent-foreground hover:opacity-85",
        secondary: "bg-soft text-foreground hover:bg-soft-strong",
        outline:
          "border border-line-strong bg-surface text-foreground hover:bg-soft",
        ghost: "text-muted hover:bg-soft hover:text-foreground",
        link: "text-foreground underline-offset-4 hover:underline",
      },
      size: {
        sm: "h-8 px-3 text-sm",
        md: "h-10 px-4 text-[15px]",
        lg: "h-12 px-5 text-base",
        icon: "size-10",
        "icon-sm": "size-8",
      },
    },
    defaultVariants: {
      variant: "primary",
      size: "md",
    },
  }
);

export interface ButtonBaseProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonBaseVariants> {
  /** Render the children as the element itself (merges className/styles). */
  asChild?: boolean;
  /** Replaces children with a spinner and marks the control busy. */
  loading?: boolean;
  /** Screen-reader label while loading. Ignored when `loading` is false. */
  loadingLabel?: string;
}

function Spinner() {
  return (
    <svg
      aria-hidden="true"
      className="size-4 animate-spin"
      viewBox="0 0 24 24"
      fill="none"
    >
      <circle
        className="opacity-25"
        cx="12"
        cy="12"
        r="10"
        stroke="currentColor"
        strokeWidth="4"
      />
      <path
        className="opacity-90"
        fill="currentColor"
        d="M4 12a8 8 0 0 1 8-8v4a4 4 0 0 0-4 4H4z"
      />
    </svg>
  );
}

export const ButtonBase = React.forwardRef<HTMLButtonElement, ButtonBaseProps>(
  function ButtonBase(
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
    const classes = cn(buttonBaseVariants({ variant, size }), className);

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
        {loading ? <Spinner /> : children}
      </button>
    );
  }
);

export { buttonBaseVariants };
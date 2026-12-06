import * as React from "react";

import { cva, type VariantProps } from "../lib/variants";
import { cn } from "../lib/cn";
import { focusRing } from "../lib/focus-ring";

/**
 * IconButton — a square, single-action control for icons (close, more,
 * search, …). `sm` and above keep a 32px-or-larger hit target.
 */

const iconButtonVariants = cva(
  [
    "inline-flex shrink-0 select-none items-center justify-center rounded-lg text-current",
    "transition-[background-color,color,border-color,opacity,box-shadow,transform] duration-base ease-standard",
    "active:scale-[0.95]",
    focusRing,
    "disabled:pointer-events-none disabled:opacity-50",
  ].join(" "),
  {
    variants: {
      variant: {
        ghost: "text-muted hover:bg-soft hover:text-foreground",
        soft: "bg-soft text-muted hover:bg-soft-strong hover:text-foreground",
        outline:
          "border border-line text-muted hover:border-line-strong hover:text-foreground",
        solid: "bg-accent text-accent-foreground hover:opacity-90",
      },
      size: {
        xs: "size-7",
        sm: "size-8",
        md: "size-9",
        lg: "size-10",
        xl: "size-11",
      },
    },
    defaultVariants: {
      variant: "ghost",
      size: "md",
    },
  }
);

export interface IconButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof iconButtonVariants> {}

export const IconButton = React.forwardRef<HTMLButtonElement, IconButtonProps>(
  function IconButton(
    { className, variant, size, type = "button", children, ...props },
    ref
  ) {
    return (
      <button
        ref={ref}
        type={type}
        className={cn(iconButtonVariants({ variant, size }), className)}
        {...props}
      >
        {children}
      </button>
    );
  }
);

export { iconButtonVariants };
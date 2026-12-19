"use client";

import * as React from "react";

import { cn } from "../lib/cn";
import { focusRing } from "../lib/focus-ring";

export interface ShimmerBorderButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  /** Visual surface behind the animated border. */
  variant?: "default" | "primary";
  /** Seconds for one full rotation of the border shimmer. */
  speed?: number;
  /** Bright leading color of the conic border sweep. */
  colorFrom?: string;
  /** Secondary color of the conic border sweep. */
  colorTo?: string;
  /** `hover` pauses the sweep until hover or keyboard focus. */
  trigger?: "hover" | "always";
}

/**
 * ShimmerBorderButton — a hairline button with a thin conic-gradient border
 * sweep driven by `@property --shimmer-angle`. Browsers without `@property`
 * gracefully keep the static gradient; reduced motion stops the sweep.
 */
export const ShimmerBorderButton = React.forwardRef<
  HTMLButtonElement,
  ShimmerBorderButtonProps
>(function ShimmerBorderButton(
  {
    className,
    children,
    variant = "default",
    speed = 3.2,
    colorFrom = "var(--foreground)",
    colorTo = "var(--muted)",
    trigger = "hover",
    type = "button",
    style,
    ...props
  },
  ref
) {
  const buttonStyle = {
    ...style,
    ["--shimmer-from" as string]: colorFrom,
    ["--shimmer-to" as string]: colorTo,
    ["--shimmer-duration" as string]: `${Math.max(speed, 0.4)}s`,
  } as React.CSSProperties;

  return (
    <button
      ref={ref}
      type={type}
      data-trigger={trigger}
      style={buttonStyle}
      className={cn(
        "shimmer-border group relative inline-flex select-none items-center justify-center rounded-lg p-px",
        "transition-transform duration-fast ease-out active:scale-[0.98] motion-reduce:transition-none",
        "disabled:pointer-events-none disabled:opacity-50",
        focusRing,
        className
      )}
      {...props}
    >
      <span
        aria-hidden="true"
        className="shimmer-border__glow pointer-events-none absolute inset-0 rounded-[inherit]"
      />
      <span
        className={cn(
          "relative z-[1] inline-flex h-9 items-center justify-center gap-2 rounded-[7px] px-4 text-sm font-medium",
          variant === "primary"
            ? "bg-accent text-accent-foreground"
            : "bg-surface text-foreground"
        )}
      >
        {children}
      </span>
    </button>
  );
});

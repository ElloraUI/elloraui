import * as React from "react";

import { cva, type VariantProps } from "../lib/variants";
import { cn } from "../lib/cn";

/**
 * Alert — a framed inline message for contextual feedback. Defaults to a
 * soft monochrome surface; `danger` / `success` tint the chrome only when
 * the tone is genuinely semantic.
 */

const alertVariants = cva(
  ["relative flex gap-3.5 rounded-xl border p-5"],
  {
    variants: {
      variant: {
        default: "border-line bg-surface text-muted",
        info: "border-line-strong bg-soft text-foreground",
        warning: "border-line-strong bg-soft text-foreground",
        danger: "border-danger/40 bg-danger/10 text-foreground",
        success: "border-success/40 bg-success/10 text-foreground",
      },
      size: {
        sm: "gap-3 rounded-lg p-3.5",
        md: "gap-3.5 rounded-xl p-5",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "md",
    },
  }
);

export interface AlertProps
  extends Omit<React.HTMLAttributes<HTMLDivElement>, "title">,
    VariantProps<typeof alertVariants> {
  /** Short emphasis line rendered above the message. */
  title?: React.ReactNode;
  /** Icon shown in the leading slot. */
  icon?: React.ReactNode;
}

export function Alert({
  className,
  variant = "default",
  size = "md",
  title,
  icon,
  children,
  "aria-live": ariaLive,
  role,
  ...props
}: AlertProps) {
  const isDanger = variant === "danger";

  return (
    <div
      role={role ?? (isDanger ? "alert" : undefined)}
      aria-live={ariaLive ?? (isDanger ? "assertive" : "polite")}
      className={cn(alertVariants({ variant, size }), className)}
      {...props}
    >
      {icon ? (
        <div className="mt-0.5 shrink-0 [&>svg]:size-[18px] [&>svg]:text-current">
          {icon}
        </div>
      ) : null}

      <div className="min-w-0 flex-1">
        {title ? (
          <p className="mb-1 text-sm font-medium text-foreground">
            {title}
          </p>
        ) : null}
        <div className={cn("text-[15px]", title ? "text-muted" : "text-foreground")}>{children}</div>
      </div>
    </div>
  );
}

export { alertVariants };
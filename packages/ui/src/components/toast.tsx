"use client";

import * as React from "react";

import { useControllableState } from "../lib/a11y";
import { cn } from "../lib/cn";
import { cva, type VariantProps } from "../lib/variants";

/**
 * Toast — a transient notification with an explicit open state.
 *
 * `Toast` is the message; `ToastViewport` is the fixed stack that owns
 * placement. Timing is left to the caller (`duration` is available when a
 * toast should dismiss itself), so notifications never disappear while
 * someone is reading them.
 */

const toastVariants = cva(
  [
    "pointer-events-auto relative flex w-full items-start gap-3 rounded-xl border",
    "bg-surface text-foreground shadow-lg",
    "animate-slide-in-right",
  ].join(" "),
  {
    variants: {
      variant: {
        info: "border-line",
        success: "border-success/40",
        warning: "border-line-strong",
        error: "border-danger/40",
      },
      size: {
        sm: "p-3.5",
        md: "p-4",
      },
    },
    defaultVariants: {
      variant: "info",
      size: "md",
    },
  }
);

type ToastVariant = NonNullable<VariantProps<typeof toastVariants>["variant"]>;

function ToastIcon({ variant }: { variant: ToastVariant }) {
  const common = {
    "aria-hidden": true,
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 1.8,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
    className: "mt-0.5 size-[18px] shrink-0",
  };

  if (variant === "success") {
    return (
      <svg {...common} className={cn(common.className, "text-success")}>
        <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
        <path d="m9 11 3 3L22 4" />
      </svg>
    );
  }

  if (variant === "error") {
    return (
      <svg {...common} className={cn(common.className, "text-danger")}>
        <circle cx="12" cy="12" r="10" />
        <path d="m15 9-6 6M9 9l6 6" />
      </svg>
    );
  }

  if (variant === "warning") {
    return (
      <svg {...common}>
        <path d="m21.73 18-8-14a2 2 0 0 0-3.46 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z" />
        <path d="M12 9v4M12 17h.01" />
      </svg>
    );
  }

  return (
    <svg {...common} className={cn(common.className, "text-muted")}>
      <circle cx="12" cy="12" r="10" />
      <path d="M12 16v-4M12 8h.01" />
    </svg>
  );
}

export interface ToastProps
  extends Omit<React.HTMLAttributes<HTMLDivElement>, "title">,
    VariantProps<typeof toastVariants> {
  /** Controlled visibility. */
  open?: boolean;
  /** Initial visibility when uncontrolled. Defaults to false. */
  defaultOpen?: boolean;
  /** Called when the toast opens or is dismissed. */
  onOpenChange?: (open: boolean) => void;
  /** Short headline. */
  title: React.ReactNode;
  /** Optional supporting detail. */
  description?: React.ReactNode;
  /** Replace the default variant icon. */
  icon?: React.ReactNode;
  /** Optional action rendered below the message. */
  action?: React.ReactNode;
  /** Auto-dismiss delay in milliseconds. `0` (default) keeps it open. */
  duration?: number;
}

export const Toast = React.forwardRef<HTMLDivElement, ToastProps>(
  function Toast(
    {
      className,
      variant = "info",
      size = "md",
      open,
      defaultOpen = false,
      onOpenChange,
      title,
      description,
      icon,
      action,
      duration = 0,
      children,
      ...props
    },
    ref
  ) {
    const [isOpen, setOpen] = useControllableState<boolean>({
      value: open,
      defaultValue: defaultOpen,
      onChange: onOpenChange,
      name: "Toast",
    });

    React.useEffect(() => {
      if (!isOpen || duration <= 0) return;

      const timer = window.setTimeout(() => setOpen(false), duration);
      return () => window.clearTimeout(timer);
    }, [duration, isOpen, setOpen]);

    if (!isOpen) {
      return null;
    }

    const resolvedVariant: ToastVariant = variant ?? "info";
    const isError = resolvedVariant === "error";

    return (
      <div
        ref={ref}
        role={isError ? "alert" : "status"}
        aria-live={isError ? "assertive" : "polite"}
        aria-atomic="true"
        data-state="open"
        data-variant={resolvedVariant}
        className={cn(toastVariants({ variant: resolvedVariant, size }), className)}
        {...props}
      >
        {icon ?? <ToastIcon variant={resolvedVariant} />}

        <div className="min-w-0 flex-1">
          <p className="text-sm font-medium leading-5 text-foreground">
            {title}
          </p>

          {description ? (
            <p className="mt-0.5 text-[13px] leading-5 text-muted">
              {description}
            </p>
          ) : null}

          {action ? <div className="mt-2.5">{action}</div> : null}

          {children}
        </div>

        <button
          type="button"
          aria-label="Dismiss notification"
          onClick={() => setOpen(false)}
          className={cn(
            "-m-1 shrink-0 rounded-md p-1 text-faint transition-colors",
            "hover:bg-soft hover:text-foreground",
            "focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-foreground"
          )}
        >
          <svg
            aria-hidden="true"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            className="size-4"
          >
            <path d="M18 6 6 18M6 6l12 12" />
          </svg>
        </button>
      </div>
    );
  }
);

export interface ToastViewportProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Accessible name for the notification region. */
  label?: string;
}

export function ToastViewport({
  className,
  label = "Notifications",
  children,
  ...props
}: ToastViewportProps) {
  return (
    <div
      role="region"
      aria-label={label}
      tabIndex={-1}
      className={cn(
        "pointer-events-none fixed inset-x-0 bottom-0 z-toast flex max-h-screen flex-col-reverse gap-3 p-4 sm:inset-x-auto sm:right-0 sm:w-full sm:max-w-sm sm:p-6",
        className
      )}
      {...props}
    >
      {children}
    </div>
  );
}

export { toastVariants };

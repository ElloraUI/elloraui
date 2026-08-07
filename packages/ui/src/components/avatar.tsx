import * as React from "react";

import { cva, type VariantProps } from "../lib/variants";
import { cn } from "../lib/cn";

/**
 * Avatar — user faces with graceful fallbacks: image → initials → generic
 * mark. Requires an accessible name via `alt` (when `src` is set) or
 * `aria-label`.
 */

const avatarVariants = cva(
  "relative inline-flex shrink-0 select-none items-center justify-center overflow-hidden bg-soft font-medium text-muted",
  {
    variants: {
      size: {
        xs: "size-6 text-[10px]",
        sm: "size-8 text-xs",
        md: "size-10 text-sm",
        lg: "size-12 text-base",
        xl: "size-16 text-xl",
      },
      shape: {
        circle: "rounded-full",
        rounded: "rounded-lg",
        square: "rounded-md",
      },
    },
    defaultVariants: {
      size: "md",
      shape: "circle",
    },
  }
);

const fallbackMarkVariants = cva("", {
  variants: {
    size: {
      xs: "size-1.5",
      sm: "size-2",
      md: "size-2.5",
      lg: "size-3",
      xl: "size-4",
    },
  },
});

export interface AvatarProps
  extends React.HTMLAttributes<HTMLSpanElement>,
    VariantProps<typeof avatarVariants> {
  /** Image source. Renders `fallback` when missing or on load error. */
  src?: string;
  /** Accessible name; also used as the image `alt` when `src` is set. */
  "aria-label"?: string;
  /** Alternative text used only by the image (defaults to the label). */
  alt?: string;
  /** Shown when no image (or when the image fails to load). */
  fallback?: React.ReactNode;
}

export function Avatar({
  className,
  size = "md",
  shape = "circle",
  src,
  alt,
  fallback,
  "aria-label": ariaLabel,
  ...props
}: AvatarProps) {
  const [failed, setFailed] = React.useState(false);

  const showImage = Boolean(src) && !failed;

  const name = ariaLabel ?? alt;

  return (
    <span
      className={cn(avatarVariants({ size, shape }), className)}
      aria-label={name}
      role={name ? "img" : undefined}
      {...props}
    >
      {showImage ? (
        <img
          src={src}
          alt={alt ?? name ?? ""}
          onError={() => setFailed(true)}
          className="size-full object-cover"
        />
      ) : (
        <>
          {fallback ?? (
            <span
              aria-hidden="true"
              className={cn(
                "rounded-full bg-line-strong/60",
                fallbackMarkVariants({ size })
              )}
            />
          )}
        </>
      )}
    </span>
  );
}

export { avatarVariants };
"use client";

import type { CSSProperties, HTMLAttributes, ReactNode } from "react";
import { motion, useReducedMotion } from "framer-motion";

import { cn } from "@/lib/cn";

export interface AnimatedGradientBorderProps
  extends Omit<HTMLAttributes<HTMLDivElement>, "children"> {
  children: ReactNode;
  /** Outer corner radius in pixels. */
  radius?: number;
  borderWidth?: number;
  /** Seconds per rotation. */
  duration?: number;
  tone?: "cool" | "neutral";
  contentClassName?: string;
}

const gradients = {
  cool:
    "conic-gradient(from 0deg, transparent 0deg, #60a5fa 70deg, #a78bfa 150deg, #f472b6 230deg, transparent 320deg)",
  neutral:
    "conic-gradient(from 0deg, transparent 0deg, color-mix(in oklab, var(--foreground) 22%, transparent) 90deg, color-mix(in oklab, var(--foreground) 8%, transparent) 180deg, transparent 300deg)",
} as const;

/**
 * A one-pixel gradient ring that rotates slowly around its content. The inner
 * surface is opaque so the gradient reads as a border, not a background wash.
 */
export function AnimatedGradientBorder({
  children,
  className,
  radius = 16,
  borderWidth = 1,
  duration = 16,
  tone = "cool",
  contentClassName,
  style,
  ...props
}: AnimatedGradientBorderProps) {
  const reduceMotion = useReducedMotion();

  return (
    <div
      className={cn("relative overflow-hidden", className)}
      style={{
        borderRadius: radius,
        padding: borderWidth,
        ...style,
      }}
      {...props}
    >
      <motion.div
        aria-hidden="true"
        className="pointer-events-none absolute left-1/2 top-1/2 aspect-square w-[220%] -translate-x-1/2 -translate-y-1/2"
        style={{ background: gradients[tone] }}
        animate={reduceMotion ? undefined : { rotate: 360 }}
        transition={{ duration, repeat: Infinity, ease: "linear" }}
      />

      <div
        className={cn("relative z-10 h-full w-full bg-background", contentClassName)}
        style={
          {
            borderRadius: Math.max(radius - borderWidth, 0),
          } satisfies CSSProperties
        }
      >
        {children}
      </div>
    </div>
  );
}

"use client";

import type { CSSProperties, HTMLAttributes, PointerEvent } from "react";
import { useRef } from "react";
import { useReducedMotion } from "framer-motion";

import { cn } from "@/lib/cn";

export interface GlowCardProps extends HTMLAttributes<HTMLDivElement> {
  /** CSS colour used for the cursor spotlight. Defaults to a neutral wash. */
  glowColor?: string;
  /** Radius of the spotlight in pixels. */
  glowSize?: number;
  contentClassName?: string;
}

const DEFAULT_GLOW =
  "color-mix(in oklab, var(--foreground) 9%, transparent)";

/**
 * A card whose border and surface pick up a soft spotlight under the pointer.
 * The effect is pointer-driven only: no ambient animation, and it is disabled
 * for reduced motion and touch input.
 */
export function GlowCard({
  children,
  className,
  contentClassName,
  glowColor = DEFAULT_GLOW,
  glowSize = 320,
  onPointerMove,
  onPointerLeave,
  ...props
}: GlowCardProps) {
  const ref = useRef<HTMLDivElement>(null);
  const reduceMotion = useReducedMotion();

  function movePointer(event: PointerEvent<HTMLDivElement>) {
    onPointerMove?.(event);

    if (reduceMotion || event.pointerType !== "mouse") return;

    const element = ref.current;
    if (!element) return;

    const rect = element.getBoundingClientRect();
    element.style.setProperty("--glow-x", `${event.clientX - rect.left}px`);
    element.style.setProperty("--glow-y", `${event.clientY - rect.top}px`);
    element.style.setProperty("--glow-opacity", "1");
  }

  function leavePointer(event: PointerEvent<HTMLDivElement>) {
    onPointerLeave?.(event);
    ref.current?.style.setProperty("--glow-opacity", "0");
  }

  return (
    <div
      ref={ref}
      className={cn(
        "group/glow relative overflow-hidden rounded-2xl border border-line bg-surface transition-colors duration-300 hover:border-line-strong focus-within:border-line-strong",
        className
      )}
      style={{ "--glow-opacity": 0 } as CSSProperties}
      onPointerMove={movePointer}
      onPointerLeave={leavePointer}
      {...props}
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-[var(--glow-opacity)] transition-opacity duration-300"
        style={{
          background: `radial-gradient(${glowSize}px circle at var(--glow-x, 50%) var(--glow-y, 50%), ${glowColor}, transparent 70%)`,
        }}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 rounded-[inherit] opacity-[var(--glow-opacity)] transition-opacity duration-300"
        style={{
          padding: 1,
          background: `radial-gradient(${glowSize}px circle at var(--glow-x, 50%) var(--glow-y, 50%), ${glowColor}, transparent 70%)`,
          WebkitMask:
            "linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0)",
          WebkitMaskComposite: "xor",
          maskComposite: "exclude",
        }}
      />
      <div className={cn("relative", contentClassName)}>{children}</div>
    </div>
  );
}

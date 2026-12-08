"use client";

import { motion, useReducedMotion } from "framer-motion";

import { cn } from "@/lib/cn";

export interface BorderBeamProps {
  className?: string;
  /** Length of the travelling beam in pixels. */
  size?: number;
  /** Seconds for one full lap. */
  duration?: number;
  delay?: number;
  borderWidth?: number;
  colorFrom?: string;
  colorTo?: string;
  reverse?: boolean;
}

/**
 * A small gradient beam that travels around the parent's border. The parent
 * must be `relative` and `overflow-hidden` with a radius; the beam inherits it.
 * Reduced-motion users get the same beam parked at the top-left corner.
 */
export function BorderBeam({
  className,
  size = 120,
  duration = 12,
  delay = 0,
  borderWidth = 1,
  colorFrom = "rgba(96,165,250,0.9)",
  colorTo = "rgba(244,114,182,0.9)",
  reverse = false,
}: BorderBeamProps) {
  const reduceMotion = useReducedMotion();
  const from = reverse ? "100%" : "0%";
  const to = reverse ? "0%" : "100%";

  return (
    <div
      aria-hidden="true"
      className={cn(
        "pointer-events-none absolute inset-0 overflow-hidden rounded-[inherit]",
        className
      )}
      style={{
        padding: borderWidth,
        WebkitMask:
          "linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0)",
        WebkitMaskComposite: "xor",
        maskComposite: "exclude",
      }}
    >
      <motion.div
        className="absolute aspect-square"
        style={{
          width: size,
          offsetPath: `rect(0 auto auto 0 round ${size}px)`,
          background: `linear-gradient(to left, ${colorFrom}, ${colorTo}, transparent)`,
        }}
        initial={{ offsetDistance: from }}
        animate={{ offsetDistance: to }}
        transition={
          reduceMotion
            ? { duration: 0 }
            : {
                duration,
                delay,
                repeat: Infinity,
                ease: "linear",
              }
        }
      />
    </div>
  );
}

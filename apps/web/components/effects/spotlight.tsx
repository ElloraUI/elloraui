"use client";

import { motion, useReducedMotion } from "framer-motion";

import { cn } from "@/lib/cn";

export interface SpotlightProps {
  className?: string;
  /** `neutral` is the Aceternity-style white cone; `cool` is a low-opacity colour wash. */
  tone?: "neutral" | "cool";
  /** Slowly drift the cone. Disabled automatically for reduced motion. */
  animated?: boolean;
}

const gradients = {
  neutral: {
    cone: "linear-gradient(180deg, color-mix(in oklab, var(--foreground) 18%, transparent), color-mix(in oklab, var(--foreground) 5%, transparent) 48%, transparent 76%)",
    glow: "radial-gradient(ellipse 55% 45% at 50% 0%, color-mix(in oklab, var(--foreground) 9%, transparent), transparent 72%)",
  },
  cool: {
    cone: "linear-gradient(180deg, rgba(96,165,250,0.26), rgba(167,139,250,0.12) 48%, transparent 76%)",
    glow: "radial-gradient(ellipse 55% 45% at 50% 0%, rgba(244,114,182,0.10), transparent 72%)",
  },
} as const;

/**
 * A soft overhead spotlight for dark surfaces. One animation at most: the
 * cone drifts a few pixels, while the glow stays static.
 */
export function Spotlight({
  className,
  tone = "neutral",
  animated = true,
}: SpotlightProps) {
  const reduceMotion = useReducedMotion();
  const { cone, glow } = gradients[tone];
  const shouldAnimate = animated && !reduceMotion;

  return (
    <div
      aria-hidden="true"
      className={cn(
        "pointer-events-none absolute inset-x-0 top-0 h-[640px] overflow-hidden",
        className
      )}
    >
      <div className="absolute inset-0" style={{ background: glow }} />

      <motion.div
        className="absolute left-1/2 top-0 h-full w-[150%] -translate-x-1/2"
        style={{
          background: cone,
          clipPath: "polygon(50% 0%, 96% 100%, 4% 100%)",
          filter: "blur(28px)",
        }}
        animate={
          shouldAnimate
            ? { x: ["-2.5%", "2.5%", "-2.5%"], rotate: [-1.5, 1.5, -1.5] }
            : undefined
        }
        transition={{
          duration: 22,
          repeat: Infinity,
          ease: "easeInOut",
        }}
      />
    </div>
  );
}

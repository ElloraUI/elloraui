"use client";

import type { ReactNode } from "react";
import {
  motion,
  useReducedMotion,
  type HTMLMotionProps,
} from "framer-motion";

import { MOTION } from "@/lib/motion";

export interface BlurFadeProps extends HTMLMotionProps<"div"> {
  children: ReactNode;
  delay?: number;
  duration?: number;
  /** Pixels to travel while fading in. */
  distance?: number;
  blur?: number;
  direction?: "up" | "down" | "left" | "right" | "none";
  /** Only animate the first time it enters the viewport. */
  once?: boolean;
  inViewMargin?: string;
}

const offsets = {
  up: { x: 0, y: 1 },
  down: { x: 0, y: -1 },
  left: { x: 1, y: 0 },
  right: { x: -1, y: 0 },
  none: { x: 0, y: 0 },
} as const;

/**
 * Blur-fade-up entrance with the site's easing. Style-only fallback for reduced
 * motion: no offset, no blur, no movement.
 */
export function BlurFade({
  children,
  className,
  delay = 0,
  duration = MOTION.duration.base,
  distance = 16,
  blur = 8,
  direction = "up",
  once = true,
  inViewMargin = "-80px",
  ...props
}: BlurFadeProps) {
  const reduceMotion = useReducedMotion();
  const offset = offsets[direction];

  return (
    <motion.div
      initial={
        reduceMotion
          ? false
          : {
              opacity: 0,
              x: offset.x * distance,
              y: offset.y * distance,
              filter: `blur(${blur}px)`,
            }
      }
      whileInView={{ opacity: 1, x: 0, y: 0, filter: "blur(0px)" }}
      viewport={{ once, margin: inViewMargin }}
      transition={{ duration, delay, ease: MOTION.ease }}
      className={className}
      {...props}
    >
      {children}
    </motion.div>
  );
}

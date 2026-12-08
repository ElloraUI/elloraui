"use client";

import type { HTMLAttributes, PointerEvent, ReactNode } from "react";
import {
  motion,
  useReducedMotion,
  useSpring,
} from "framer-motion";import { useRef } from "react";

import { cn } from "@/lib/cn";

export interface TiltFrameProps extends HTMLAttributes<HTMLDivElement> {
  children: ReactNode;
  /** Maximum rotation in degrees. The spec caps this at 6. */
  maxTilt?: number;
  /** Inner wrapper class, useful for padding and background. */
  contentClassName?: string;
}

/**
 * Pointer-driven 3D tilt, capped at 6 degrees. It is mouse-only, resets on
 * leave, and is fully disabled for reduced motion.
 */
export function TiltFrame({
  children,
  className,
  contentClassName,
  maxTilt = 6,
  onPointerMove,
  onPointerLeave,
  ...props
}: TiltFrameProps) {
  const frameRef = useRef<HTMLDivElement>(null);
  const reduceMotion = useReducedMotion();
  const rotateX = useSpring(0, { stiffness: 260, damping: 22 });
  const rotateY = useSpring(0, { stiffness: 260, damping: 22 });

  function movePointer(event: PointerEvent<HTMLDivElement>) {
    onPointerMove?.(event);

    if (reduceMotion || event.pointerType !== "mouse") return;

    const element = frameRef.current;
    if (!element) return;

    const rect = element.getBoundingClientRect();
    const px = (event.clientX - rect.left) / rect.width;
    const py = (event.clientY - rect.top) / rect.height;

    rotateY.set((px - 0.5) * maxTilt * 2);
    rotateX.set((0.5 - py) * maxTilt * 2);
  }

  function leavePointer(event: PointerEvent<HTMLDivElement>) {
    onPointerLeave?.(event);
    rotateX.set(0);
    rotateY.set(0);
  }

  return (
    <div
      ref={frameRef}
      className={cn("[perspective:1000px]", className)}
      onPointerMove={movePointer}
      onPointerLeave={leavePointer}
      {...props}
    >
      <motion.div
        style={{
          rotateX,
          rotateY,
          transformStyle: "preserve-3d",
        }}
        className={cn(
          "relative overflow-hidden rounded-2xl border border-line bg-surface",
          contentClassName
        )}
      >
        <div style={{ transform: "translateZ(24px)" }}>{children}</div>
      </motion.div>
    </div>
  );
}

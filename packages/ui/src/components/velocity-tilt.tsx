"use client";

import * as React from "react";

import { cn } from "../lib/cn";
import { useCoarsePointer, usePrefersReducedMotion } from "../lib/motion";
import {
  advanceSpring,
  createSpring,
  createVelocityTracker,
  decayVelocity,
  pushVelocitySample,
  resetVelocityTracker,
  velocityToTilt,
  type SpringState,
  type VelocityTracker,
} from "../lib/physics";
import { useInViewPause } from "../lib/spatial";

export interface VelocityTiltProps
  extends React.HTMLAttributes<HTMLDivElement> {
  /** Maximum tilt angle in degrees. */
  maxTilt?: number;
  /** CSS perspective distance in px; lower values exaggerate the tilt. */
  perspective?: number;
  /** Pointer speed (px/s) that produces the full `maxTilt`. */
  referenceVelocity?: number;
  /** Card content. */
  children?: React.ReactNode;
}

const TILT_SPRING = { stiffness: 260, damping: 22 };

/**
 * VelocityTilt — a card that tilts in the direction the pointer is moving
 * across it, then springs upright when the pointer stops or leaves.
 *
 * Unlike position-based 3D cards, the angle comes from smoothed pointer
 * velocity, so a slow pass barely leans while a quick flick leans fully and
 * settles with a small overshoot. Only `transform` animates.
 *
 * Disabled on touch / coarse pointers and under reduced motion. The frame
 * loop pauses while off-screen or the tab is hidden and cleans up all
 * listeners and frames on unmount.
 */
export const VelocityTilt = React.forwardRef<HTMLDivElement, VelocityTiltProps>(
  function VelocityTilt(
    {
      maxTilt = 10,
      perspective = 900,
      referenceVelocity = 900,
      className,
      children,
      onPointerMove,
      onPointerLeave,
      ...props
    },
    ref
  ) {
    const reduced = usePrefersReducedMotion();
    const coarse = useCoarsePointer();
    const rootRef = React.useRef<HTMLDivElement | null>(null);
    const inView = useInViewPause(rootRef);
    const inactive = reduced || coarse;

    const rotateXRef = React.useRef<SpringState>(createSpring(0));
    const rotateYRef = React.useRef<SpringState>(createSpring(0));
    const trackerXRef = React.useRef<VelocityTracker>(createVelocityTracker());
    const trackerYRef = React.useRef<VelocityTracker>(createVelocityTracker());
    const velocityRef = React.useRef({ x: 0, y: 0 });
    const lastMoveRef = React.useRef(0);
    const rafRef = React.useRef<number | null>(null);
    const lastTimeRef = React.useRef(0);

    const settingsRef = React.useRef({
      maxTilt,
      perspective,
      referenceVelocity,
    });
    settingsRef.current = { maxTilt, perspective, referenceVelocity };

    const setRootRef = React.useCallback(
      (node: HTMLDivElement | null) => {
        rootRef.current = node;
        if (typeof ref === "function") ref(node);
        else if (ref) {
          (ref as React.MutableRefObject<HTMLDivElement | null>).current =
            node;
        }
      },
      [ref]
    );

    const apply = React.useCallback(() => {
      const node = rootRef.current;
      if (!node) return;
      const { perspective: distance } = settingsRef.current;
      node.style.transform = `perspective(${distance}px) rotateX(${rotateXRef.current.value.toFixed(2)}deg) rotateY(${rotateYRef.current.value.toFixed(2)}deg)`;
    }, []);

    const stopLoop = React.useCallback(() => {
      if (rafRef.current !== null) {
        window.cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
    }, []);

    const tick = React.useCallback(
      (time: number) => {
        rafRef.current = null;
        const dt = Math.min(
          Math.max((time - lastTimeRef.current) / 1000, 0),
          0.064
        );
        lastTimeRef.current = time;

        const idleMs = time - lastMoveRef.current;
        if (idleMs > 48) {
          const velocity = velocityRef.current;
          velocity.x = decayVelocity(velocity.x, dt, 0.085);
          velocity.y = decayVelocity(velocity.y, dt, 0.085);
          if (Math.abs(velocity.x) < 2) velocity.x = 0;
          if (Math.abs(velocity.y) < 2) velocity.y = 0;
        }

        const { maxTilt: limit, referenceVelocity: reference } =
          settingsRef.current;
        const velocity = velocityRef.current;
        // Moving right tilts the right edge back (rotateY positive moves the
        // left edge toward the viewer in CSS); moving down leans the bottom
        // away. Signs are chosen so the card leans into the motion.
        const targetY = velocityToTilt(velocity.x, limit, reference);
        const targetX = -velocityToTilt(velocity.y, limit * 0.72, reference);

        const movingX = advanceSpring(
          rotateXRef.current,
          targetX,
          dt,
          TILT_SPRING
        );
        const movingY = advanceSpring(
          rotateYRef.current,
          targetY,
          dt,
          TILT_SPRING
        );
        apply();

        if (
          movingX ||
          movingY ||
          Math.abs(velocity.x) > 0 ||
          Math.abs(velocity.y) > 0
        ) {
          rafRef.current = window.requestAnimationFrame(tick);
        }
      },
      [apply]
    );

    const startLoop = React.useCallback(() => {
      if (inactive || !inView) return;
      if (rafRef.current !== null) return;
      lastTimeRef.current = performance.now();
      rafRef.current = window.requestAnimationFrame(tick);
    }, [inView, inactive, tick]);

    // Snap upright when motion is off, the pointer is coarse, or the card
    // leaves the viewport / the tab is hidden.
    React.useEffect(() => {
      if (!inactive && inView) return;
      stopLoop();
      velocityRef.current = { x: 0, y: 0 };
      rotateXRef.current = createSpring(0);
      rotateYRef.current = createSpring(0);
      resetVelocityTracker(trackerXRef.current);
      resetVelocityTracker(trackerYRef.current);
      const node = rootRef.current;
      if (node) node.style.transform = "";
    }, [inactive, inView, stopLoop]);

    React.useEffect(() => stopLoop, [stopLoop]);

    React.useEffect(() => {
      const resetVelocity = () => {
        velocityRef.current = { x: 0, y: 0 };
        resetVelocityTracker(trackerXRef.current);
        resetVelocityTracker(trackerYRef.current);
        startLoop();
      };
      window.addEventListener("blur", resetVelocity);
      return () => window.removeEventListener("blur", resetVelocity);
    }, [startLoop]);

    return (
      <div
        ref={setRootRef}
        className={cn(
          "relative rounded-xl border border-line bg-surface p-5 will-change-transform",
          "transition-colors duration-fast ease-out motion-reduce:transform-none",
          className
        )}
        onPointerMove={(event) => {
          onPointerMove?.(event);
          if (event.defaultPrevented || inactive || !inView) return;
          if (event.pointerType !== "mouse") return;
          const time = performance.now();
          const trackerX = trackerXRef.current;
          const trackerY = trackerYRef.current;
          const vx = pushVelocitySample(trackerX, event.clientX, time);
          const vy = pushVelocitySample(trackerY, event.clientY, time);
          velocityRef.current = { x: vx, y: vy };
          lastMoveRef.current = time;
          startLoop();
        }}
        onPointerLeave={(event) => {
          onPointerLeave?.(event);
          if (inactive) return;
          velocityRef.current = { x: 0, y: 0 };
          resetVelocityTracker(trackerXRef.current);
          resetVelocityTracker(trackerYRef.current);
          startLoop();
        }}
        {...props}
      >
        {children}
      </div>
    );
  }
);

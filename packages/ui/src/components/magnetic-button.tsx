"use client";

import * as React from "react";

import { Button, type ButtonProps } from "./button";
import { clamp } from "../lib/motion-engine";
import { useCoarsePointer, usePrefersReducedMotion } from "../lib/motion";
import { advanceSpring, createSpring, type SpringState } from "../lib/physics";
import { useInViewPause } from "../lib/spatial";

export interface MagneticButtonProps extends ButtonProps {
  /** How strongly the button follows the pointer (0–1). */
  strength?: number;
  /** Distance in pixels around the button where the magnetic field applies. */
  radius?: number;
  /** Multiplier for the inner label's follow distance. */
  labelStrength?: number;
}

/** Lightly underdamped position spring: follows quickly, settles with a hint of overshoot. */
const MAGNET_SPRING = { stiffness: 260, damping: 18 };
/** Maximum pull along each axis, in px. */
const MAX_PULL_X = 11;
const MAX_PULL_Y = 8;
/**
 * The label starts from the same origin as the button (it is a child), so
 * its own offset only needs to be the extra `labelStrength - 1` share.
 */

/**
 * MagneticButton — a Button that leans toward the pointer within a radius
 * and springs back to rest. Pointer events are read from `window` so the
 * field works before the pointer reaches the button.
 *
 * Disabled on touch / coarse pointers and when reduced motion is requested.
 * The animation loop pauses while the button is off-screen or the tab is
 * hidden, and every listener and frame is cleaned up on unmount.
 */
export const MagneticButton = React.forwardRef<
  HTMLButtonElement,
  MagneticButtonProps
>(function MagneticButton(
  {
    strength = 0.28,
    radius = 96,
    labelStrength = 1.45,
    disabled,
    loading,
    children,
    ...props
  },
  ref
) {
  const reduced = usePrefersReducedMotion();
  const coarse = useCoarsePointer();
  const buttonRef = React.useRef<HTMLButtonElement | null>(null);
  const labelRef = React.useRef<HTMLSpanElement | null>(null);
  const xRef = React.useRef<SpringState>(createSpring(0));
  const yRef = React.useRef<SpringState>(createSpring(0));
  const targetRef = React.useRef({ x: 0, y: 0 });
  const rafRef = React.useRef<number | null>(null);
  const lastRef = React.useRef(0);
  const strengthRef = React.useRef(strength);
  const radiusRef = React.useRef(radius);
  const labelStrengthRef = React.useRef(labelStrength);
  strengthRef.current = strength;
  radiusRef.current = radius;
  labelStrengthRef.current = labelStrength;

  const inView = useInViewPause(buttonRef);
  const inactive = disabled || loading || reduced || coarse;

  const setButtonRef = React.useCallback(
    (node: HTMLButtonElement | null) => {
      buttonRef.current = node;
      if (typeof ref === "function") ref(node);
      else if (ref) {
        (ref as React.MutableRefObject<HTMLButtonElement | null>).current =
          node;
      }
    },
    [ref]
  );

  const apply = React.useCallback(() => {
    const button = buttonRef.current;
    if (!button) return;
    const x = xRef.current.value;
    const y = yRef.current.value;
    button.style.transform = `translate3d(${x.toFixed(2)}px, ${y.toFixed(2)}px, 0)`;
    if (labelRef.current) {
      const extra = labelStrengthRef.current - 1;
      labelRef.current.style.transform = `translate3d(${(x * extra).toFixed(2)}px, ${(y * extra).toFixed(2)}px, 0)`;
    }
  }, []);

  const stopLoop = React.useCallback(() => {
    if (rafRef.current !== null) {
      window.cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
  }, []);

  const startLoop = React.useCallback(() => {
    if (inactive || !inView) return;
    if (rafRef.current !== null) return;
    lastRef.current = performance.now();
    rafRef.current = window.requestAnimationFrame(function loop(time) {
      rafRef.current = null;
      const dt = Math.min(Math.max((time - lastRef.current) / 1000, 0), 0.064);
      lastRef.current = time;
      const target = targetRef.current;
      const movingX = advanceSpring(xRef.current, target.x, dt, MAGNET_SPRING);
      const movingY = advanceSpring(yRef.current, target.y, dt, MAGNET_SPRING);
      apply();
      if (movingX || movingY) {
        rafRef.current = window.requestAnimationFrame(loop);
      }
    });
  }, [apply, inView, inactive]);

  // Snap to rest whenever motion is unavailable, the pointer is coarse, the
  // button is disabled, or it scrolls out of view / the tab is hidden.
  React.useEffect(() => {
    if (!inactive && inView) return;
    stopLoop();
    targetRef.current = { x: 0, y: 0 };
    xRef.current.value = 0;
    xRef.current.velocity = 0;
    yRef.current.value = 0;
    yRef.current.velocity = 0;
    apply();
  }, [inactive, inView, apply, stopLoop]);

  React.useEffect(() => {
    if (inactive || !inView) return;
    const button = buttonRef.current;
    if (!button) return;

    const onPointerMove = (event: PointerEvent) => {
      // Mouse only: touch and pen would fight scrolling and tapping.
      if (event.pointerType !== "mouse") return;
      const rect = button.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;
      const centerX = rect.left + rect.width / 2;
      const centerY = rect.top + rect.height / 2;
      const dx = event.clientX - centerX;
      const dy = event.clientY - centerY;
      const reachX = rect.width / 2 + radiusRef.current;
      const reachY = rect.height / 2 + radiusRef.current;
      const within = Math.abs(dx) <= reachX && Math.abs(dy) <= reachY;

      if (!within) {
        targetRef.current = { x: 0, y: 0 };
        startLoop();
        return;
      }

      targetRef.current = {
        x: clamp(dx * strengthRef.current, -MAX_PULL_X, MAX_PULL_X),
        y: clamp(dy * strengthRef.current, -MAX_PULL_Y, MAX_PULL_Y),
      };
      startLoop();
    };

    const reset = () => {
      targetRef.current = { x: 0, y: 0 };
      startLoop();
    };

    window.addEventListener("pointermove", onPointerMove, { passive: true });
    window.addEventListener("pointerdown", onPointerMove, { passive: true });
    window.addEventListener("blur", reset);
    document.addEventListener("mouseleave", reset);

    return () => {
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerdown", onPointerMove);
      window.removeEventListener("blur", reset);
      document.removeEventListener("mouseleave", reset);
      stopLoop();
      targetRef.current = { x: 0, y: 0 };
      xRef.current = createSpring(0);
      yRef.current = createSpring(0);
      button.style.transform = "";
      if (labelRef.current) labelRef.current.style.transform = "";
    };
  }, [inactive, inView, startLoop, stopLoop]);

  return (
    <Button ref={setButtonRef} disabled={disabled} loading={loading} {...props}>
      <span
        ref={labelRef}
        className="inline-flex items-center justify-center gap-2 will-change-transform"
      >
        {children}
      </span>
    </Button>
  );
});

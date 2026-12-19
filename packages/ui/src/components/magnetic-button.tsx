"use client";

import * as React from "react";

import { Button, type ButtonProps } from "./button";
import { usePrefersReducedMotion } from "../lib/motion";
import { clamp, damp } from "../lib/motion-engine";

export interface MagneticButtonProps extends ButtonProps {
  /** How strongly the button follows the pointer (0–1). */
  strength?: number;
  /** Distance in pixels around the button where the magnetic field applies. */
  radius?: number;
  /** Multiplier for the inner label's follow distance. */
  labelStrength?: number;
}

/**
 * MagneticButton — a Button that leans toward the pointer within a radius and
 * springs back smoothly. Disabled on touch and when reduced motion is set.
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
  const buttonRef = React.useRef<HTMLButtonElement | null>(null);
  const labelRef = React.useRef<HTMLSpanElement | null>(null);
  const currentRef = React.useRef({ x: 0, y: 0 });
  const targetRef = React.useRef({ x: 0, y: 0 });
  const rafRef = React.useRef<number | null>(null);
  const lastRef = React.useRef(0);

  const setButtonRef = React.useCallback(
    (node: HTMLButtonElement | null) => {
      buttonRef.current = node;
      if (typeof ref === "function") ref(node);
      else if (ref) (ref as React.MutableRefObject<HTMLButtonElement | null>).current = node;
    },
    [ref]
  );

  const inactive = disabled || loading || reduced;

  React.useEffect(() => {
    if (inactive) return;
    const button = buttonRef.current;
    if (!button) return;

    const apply = () => {
      const current = currentRef.current;
      button.style.transform = `translate3d(${current.x.toFixed(2)}px, ${current.y.toFixed(2)}px, 0)`;
      if (labelRef.current) {
        labelRef.current.style.transform = `translate3d(${(current.x * (labelStrength - 1)).toFixed(2)}px, ${(current.y * (labelStrength - 1)).toFixed(2)}px, 0)`;
      }
    };

    const loop = (time: number) => {
      rafRef.current = null;
      const dt = Math.min((time - lastRef.current) / 1000, 0.05);
      lastRef.current = time;
      const factor = damp(dt, 18);
      const current = currentRef.current;
      const target = targetRef.current;
      current.x += (target.x - current.x) * factor;
      current.y += (target.y - current.y) * factor;
      apply();
      if (
        Math.abs(target.x - current.x) > 0.04 ||
        Math.abs(target.y - current.y) > 0.04
      ) {
        rafRef.current = window.requestAnimationFrame(loop);
      } else {
        current.x = target.x;
        current.y = target.y;
        apply();
      }
    };

    const startLoop = () => {
      if (rafRef.current !== null) return;
      lastRef.current = performance.now();
      rafRef.current = window.requestAnimationFrame(loop);
    };

    const onPointerMove = (event: PointerEvent) => {
      if (event.pointerType === "touch" || event.pointerType === "pen") return;
      const rect = button.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;
      const centerX = rect.left + rect.width / 2;
      const centerY = rect.top + rect.height / 2;
      const dx = event.clientX - centerX;
      const dy = event.clientY - centerY;
      const within =
        Math.abs(dx) <= rect.width / 2 + radius &&
        Math.abs(dy) <= rect.height / 2 + radius;

      if (!within) {
        targetRef.current = { x: 0, y: 0 };
        startLoop();
        return;
      }

      targetRef.current = {
        x: clamp(dx * strength, -11, 11),
        y: clamp(dy * strength, -8, 8),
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
    document.addEventListener("pointerleave", reset);

    return () => {
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerdown", onPointerMove);
      window.removeEventListener("blur", reset);
      document.removeEventListener("pointerleave", reset);
      if (rafRef.current !== null) window.cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
      button.style.transform = "";
      if (labelRef.current) labelRef.current.style.transform = "";
    };
  }, [inactive, labelStrength, radius, strength]);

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

"use client";

import * as React from "react";
import { ArrowRight, Check } from "lucide-react";

import { announce } from "../lib/a11y";
import { cn } from "../lib/cn";
import { focusRing } from "../lib/focus-ring";
import { usePrefersReducedMotion } from "../lib/motion";
import { clamp } from "../lib/motion-engine";

export interface SlideToConfirmProps
  extends Omit<React.HTMLAttributes<HTMLDivElement>, "children"> {
  /** Called once the thumb passes the threshold and is released. */
  onConfirm?: () => void;
  /** Fraction of the track (0–1) that must be reached to confirm. */
  threshold?: number;
  /** Resting label inside the track. */
  label?: string;
  /** Label shown after confirmation. */
  confirmedLabel?: string;
  /** Disabled state. */
  disabled?: boolean;
  /** Time in ms before the completed state resets, set 0 to keep it completed. */
  resetDelay?: number;
}

/**
 * SlideToConfirm — drag the thumb across the track to confirm. Includes
 * end resistance, a spring snap-back on early release, pointer capture with
 * `touch-action: none`, and a full keyboard alternative (arrows + Enter).
 */
export const SlideToConfirm = React.forwardRef<HTMLDivElement, SlideToConfirmProps>(
  function SlideToConfirm(
    {
      className,
      onConfirm,
      threshold = 0.85,
      label = "Slide to deploy",
      confirmedLabel = "Deployed",
      disabled = false,
      resetDelay = 2200,
      ...props
    },
    ref
  ) {
    const reduced = usePrefersReducedMotion();
    const [confirmed, setConfirmed] = React.useState(false);
    const confirmedRef = React.useRef(confirmed);
    confirmedRef.current = confirmed;
    const trackRef = React.useRef<HTMLDivElement | null>(null);
    const thumbRef = React.useRef<HTMLButtonElement | null>(null);
    const fillRef = React.useRef<HTMLSpanElement | null>(null);
    const labelRef = React.useRef<HTMLSpanElement | null>(null);
    const progressRef = React.useRef(0);
    const targetRef = React.useRef(0);
    const draggingRef = React.useRef(false);
    const rafRef = React.useRef<number | null>(null);
    const lastTimeRef = React.useRef(0);
    const velocityRef = React.useRef(0);
    const resetTimerRef = React.useRef<number | null>(null);
    const onConfirmRef = React.useRef(onConfirm);
    onConfirmRef.current = onConfirm;

    const setRootRef = React.useCallback(
      (node: HTMLDivElement | null) => {
        trackRef.current = node;
        if (typeof ref === "function") ref(node);
        else if (ref) (ref as React.MutableRefObject<HTMLDivElement | null>).current = node;
      },
      [ref]
    );

    const maxTravel = () => {
      const track = trackRef.current;
      const thumb = thumbRef.current;
      if (!track || !thumb) return 0;
      return Math.max(track.getBoundingClientRect().width - thumb.offsetWidth - 8, 1);
    };

    const apply = React.useCallback((progress: number) => {
      progressRef.current = progress;
      const travel = maxTravel();
      if (thumbRef.current) {
        thumbRef.current.style.transform = `translate3d(${(progress * travel).toFixed(2)}px, 0, 0)`;
        thumbRef.current.setAttribute("aria-valuenow", String(Math.round(progress * 100)));
        thumbRef.current.setAttribute(
          "aria-valuetext",
          `${Math.round(progress * 100)} percent`
        );
      }
      if (fillRef.current) {
        fillRef.current.style.transform = `scaleX(${progress.toFixed(4)})`;
      }
      if (labelRef.current) {
        labelRef.current.style.opacity = String(clamp(1 - progress * 1.25, 0, 1));
        labelRef.current.style.transform = `translate3d(${(progress * 28).toFixed(2)}px, 0, 0)`;
      }
    }, []);

    const stopRaf = () => {
      if (rafRef.current !== null) {
        window.cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
    };

    const reset = React.useCallback(() => {
      if (resetTimerRef.current !== null) {
        window.clearTimeout(resetTimerRef.current);
        resetTimerRef.current = null;
      }
      stopRaf();
      draggingRef.current = false;
      targetRef.current = 0;
      velocityRef.current = 0;
      apply(0);
      setConfirmed(false);
    }, [apply]);

    const complete = React.useCallback(() => {
      stopRaf();
      draggingRef.current = false;
      apply(1);
      setConfirmed(true);
      announce(confirmedLabel);
      try {
        onConfirmRef.current?.();
      } catch {
        // Consumer owns action errors.
      }
      if (resetDelay > 0) {
        resetTimerRef.current = window.setTimeout(reset, resetDelay);
      }
    }, [apply, confirmedLabel, reset, resetDelay]);

    const animate = React.useCallback(
      (time: number) => {
        rafRef.current = null;
        const dt = Math.min(Math.max((time - lastTimeRef.current) / 1000, 0.001), 0.05);
        lastTimeRef.current = time;
        let current = progressRef.current;

        if (draggingRef.current) {
          if (reduced) {
            apply(targetRef.current);
            if (draggingRef.current) {
              rafRef.current = window.requestAnimationFrame(animate);
            }
            return;
          }
          const factor = 1 - Math.exp(-dt * 28);
          current += (targetRef.current - current) * factor;
          if (Math.abs(targetRef.current - current) < 0.001) current = targetRef.current;
          apply(current);
          if (draggingRef.current) {
            rafRef.current = window.requestAnimationFrame(animate);
          }
          return;
        }

        // Critically damped spring back to zero.
        const stiffness = 260;
        const damping = 28;
        const displacement = current - 0;
        velocityRef.current += (-stiffness * displacement - damping * velocityRef.current) * dt;
        current += velocityRef.current * dt;
        if (Math.abs(current) < 0.002 && Math.abs(velocityRef.current) < 0.05) {
          apply(0);
          velocityRef.current = 0;
          return;
        }
        apply(Math.max(0, current));
        rafRef.current = window.requestAnimationFrame(animate);
      },
      [apply]
    );

    const startLoop = () => {
      if (rafRef.current !== null) return;
      lastTimeRef.current = performance.now();
      rafRef.current = window.requestAnimationFrame(animate);
    };

    const progressFromPointer = (clientX: number) => {
      const track = trackRef.current;
      const thumb = thumbRef.current;
      if (!track || !thumb) return 0;
      const rect = track.getBoundingClientRect();
      const travel = Math.max(rect.width - thumb.offsetWidth - 8, 1);
      const raw = clamp((clientX - rect.left - thumb.offsetWidth / 2 - 4) / travel, 0, 1);
      return raw > 0.9 ? 0.9 + (raw - 0.9) * 0.65 : raw;
    };

    const onPointerDown = (event: React.PointerEvent<HTMLButtonElement>) => {
      if (disabled || confirmedRef.current || event.button !== 0) return;
      if (resetTimerRef.current !== null) {
        window.clearTimeout(resetTimerRef.current);
        resetTimerRef.current = null;
      }
      stopRaf();
      draggingRef.current = true;
      velocityRef.current = 0;
      event.currentTarget.setPointerCapture?.(event.pointerId);
      targetRef.current = progressFromPointer(event.clientX);
      if (reduced) apply(targetRef.current);
      else startLoop();
    };

    const onPointerMove = (event: React.PointerEvent<HTMLButtonElement>) => {
      if (!draggingRef.current) return;
      targetRef.current = progressFromPointer(event.clientX);
      if (reduced) apply(targetRef.current);
      else startLoop();
    };

    const endDrag = () => {
      if (!draggingRef.current) return;
      draggingRef.current = false;
      stopRaf();
      if (progressRef.current >= clamp(threshold, 0.1, 1)) {
        complete();
      } else if (reduced) {
        apply(0);
      } else {
        lastTimeRef.current = performance.now();
        rafRef.current = window.requestAnimationFrame(animate);
      }
    };

    const setFromKeyboard = (next: number) => {
      if (disabled || confirmedRef.current) return;
      stopRaf();
      draggingRef.current = false;
      velocityRef.current = 0;
      const clamped = clamp(next, 0, 1);
      targetRef.current = clamped;
      apply(clamped);
    };

    const onKeyDown = (event: React.KeyboardEvent<HTMLButtonElement>) => {
      switch (event.key) {
        case "ArrowRight":
        case "ArrowUp":
          event.preventDefault();
          setFromKeyboard(progressRef.current + 0.1);
          break;
        case "ArrowLeft":
        case "ArrowDown":
          event.preventDefault();
          setFromKeyboard(progressRef.current - 0.1);
          break;
        case "Home":
          event.preventDefault();
          setFromKeyboard(0);
          break;
        case "End":
          event.preventDefault();
          setFromKeyboard(1);
          break;
        case "Enter":
          event.preventDefault();
          if (progressRef.current >= clamp(threshold, 0.1, 1)) {
            complete();
          } else {
            announce("Slide further to confirm");
          }
          break;
      }
    };

    React.useEffect(() => {
      apply(0);
      const onResize = () => apply(progressRef.current);
      window.addEventListener("resize", onResize);
      return () => window.removeEventListener("resize", onResize);
    }, [apply]);

    React.useEffect(
      () => () => {
        stopRaf();
        if (resetTimerRef.current !== null) window.clearTimeout(resetTimerRef.current);
      },
      []
    );

    return (
      <div
        ref={setRootRef}
        className={cn(
          "relative h-14 w-full max-w-sm select-none overflow-hidden rounded-full border border-line bg-soft",
          disabled && "opacity-50",
          className
        )}
        {...props}
      >
        <span
          ref={fillRef}
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 origin-left bg-foreground/8"
          style={{ transform: "scaleX(0)" }}
        />
        <span
          ref={labelRef}
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 flex items-center justify-center pl-10 pr-4 text-sm font-medium text-muted transition-opacity duration-fast"
        >
          {confirmed ? confirmedLabel : label}
        </span>
        <button
          ref={thumbRef}
          type="button"
          role="slider"
          aria-label={label}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={0}
          aria-valuetext="0 percent"
          aria-disabled={disabled || undefined}
          disabled={disabled}
          tabIndex={0}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={endDrag}
          onPointerCancel={endDrag}
          onLostPointerCapture={endDrag}
          onKeyDown={onKeyDown}
          className={cn(
            "absolute left-1 top-1 z-[1] inline-flex size-12 touch-none select-none items-center justify-center rounded-full border border-line-strong bg-surface text-foreground shadow-sm",
            "cursor-grab transition-[border-color,color,background-color] duration-fast active:cursor-grabbing",
            "disabled:pointer-events-none",
            focusRing
          )}
        >
          {confirmed ? (
            <Check className="size-4" aria-hidden="true" />
          ) : (
            <ArrowRight className="size-4" aria-hidden="true" />
          )}
        </button>
        <span role="status" aria-live="polite" className="sr-only">
          {confirmed ? confirmedLabel : ""}
        </span>
      </div>
    );
  }
);

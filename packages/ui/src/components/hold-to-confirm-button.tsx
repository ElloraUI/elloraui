"use client";

import * as React from "react";
import { Check, RotateCcw } from "lucide-react";

import { announce } from "../lib/a11y";
import { cn } from "../lib/cn";
import { focusRing } from "../lib/focus-ring";

export interface HoldToConfirmButtonProps
  extends Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, "onClick"> {
  /** Milliseconds the press must be held before confirming. */
  duration?: number;
  /** Called once the hold completes. May return a promise. */
  onConfirm?: () => void | Promise<void>;
  /** Resting button label. */
  label?: string;
  /** Success label shown briefly after confirming. */
  confirmedLabel?: string;
  /** Color treatment of the action. */
  variant?: "danger" | "primary";
  /** How long the success state stays visible before resetting, in ms. */
  resetDelay?: number;
}

/**
 * HoldToConfirmButton — press and hold (pointer, Space or Enter) to confirm a
 * destructive action. Progress fills linearly on the rAF clock and reverses
 * quickly when released early. Progress and outcome are announced politely.
 */
export const HoldToConfirmButton = React.forwardRef<
  HTMLButtonElement,
  HoldToConfirmButtonProps
>(function HoldToConfirmButton(
  {
    className,
    duration = 1500,
    onConfirm,
    label = "Hold to delete",
    confirmedLabel = "Deleted",
    variant = "danger",
    resetDelay = 1800,
    disabled,
    onPointerDown: onPointerDownProp,
    onPointerUp: onPointerUpProp,
    onPointerCancel: onPointerCancelProp,
    onKeyDown: onKeyDownProp,
    onKeyUp: onKeyUpProp,
    onBlur: onBlurProp,
    ...props
  },
  ref
) {
  const [status, setStatus] = React.useState<"idle" | "holding" | "confirmed">("idle");
  const [live, setLive] = React.useState("");
  const statusRef = React.useRef(status);
  statusRef.current = status;
  const fillRef = React.useRef<HTMLSpanElement | null>(null);
  const ringRef = React.useRef<SVGCircleElement | null>(null);
  const progressRef = React.useRef(0);
  const rafRef = React.useRef<number | null>(null);
  const resetTimer = React.useRef<number | null>(null);
  const startTimeRef = React.useRef(0);
  const onConfirmRef = React.useRef(onConfirm);
  onConfirmRef.current = onConfirm;

  const stopRaf = () => {
    if (rafRef.current !== null) {
      window.cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
  };

  const applyProgress = (progress: number) => {
    progressRef.current = progress;
    if (fillRef.current) {
      fillRef.current.style.transform = `scaleX(${progress.toFixed(4)})`;
    }
    if (ringRef.current) {
      ringRef.current.style.strokeDashoffset = `${(100 - progress * 100).toFixed(2)}`;
    }
  };

  const reset = React.useCallback(() => {
    if (resetTimer.current !== null) {
      window.clearTimeout(resetTimer.current);
      resetTimer.current = null;
    }
    stopRaf();
    applyProgress(0);
    setStatus("idle");
    setLive("");
  }, []);

  const complete = React.useCallback(() => {
    stopRaf();
    applyProgress(1);
    setStatus("confirmed");
    setLive(confirmedLabel);
    announce(confirmedLabel);
    try {
      const result = onConfirmRef.current?.();
      if (result && typeof (result as Promise<void>).catch === "function") {
        (result as Promise<void>).catch(() => {});
      }
    } catch {
      // The action owns its error handling; the hold still completes.
    }
    resetTimer.current = window.setTimeout(reset, resetDelay);
  }, [confirmedLabel, reset, resetDelay]);

  const animateHold = React.useCallback(
    (time: number) => {
      const progress = Math.min(
        1,
        Math.max(0, (time - startTimeRef.current) / Math.max(duration, 1))
      );
      applyProgress(progress);
      if (progress >= 1) {
        complete();
      } else {
        rafRef.current = window.requestAnimationFrame(animateHold);
      }
    },
    [complete, duration]
  );

  const startHold = () => {
    if (disabled || statusRef.current === "confirmed" || statusRef.current === "holding") {
      return;
    }
    if (resetTimer.current !== null) {
      window.clearTimeout(resetTimer.current);
      resetTimer.current = null;
    }
    stopRaf();
    setStatus("holding");
    setLive("Keep holding to confirm");
    announce("Keep holding to confirm");
    startTimeRef.current = performance.now() - progressRef.current * duration;
    rafRef.current = window.requestAnimationFrame(animateHold);
  };

  const releaseHold = () => {
    if (statusRef.current !== "holding") return;
    stopRaf();
    setStatus("idle");
    setLive("Confirmation cancelled");

    let last = performance.now();
    const reverse = (time: number) => {
      rafRef.current = null;
      const dt = Math.min((time - last) / 1000, 0.05);
      last = time;
      const next = progressRef.current * Math.max(0, 1 - dt * 16);
      if (next <= 0.01) {
        applyProgress(0);
        announce("Confirmation cancelled");
        return;
      }
      applyProgress(next);
      rafRef.current = window.requestAnimationFrame(reverse);
    };
    rafRef.current = window.requestAnimationFrame(reverse);
  };

  const releaseRef = React.useRef(releaseHold);
  releaseRef.current = releaseHold;

  React.useEffect(() => {
    const onPointerUp = () => releaseRef.current();
    const onBlur = () => releaseRef.current();
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") releaseRef.current();
    };
    window.addEventListener("pointerup", onPointerUp);
    window.addEventListener("pointercancel", onPointerUp);
    window.addEventListener("blur", onBlur);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      window.removeEventListener("pointerup", onPointerUp);
      window.removeEventListener("pointercancel", onPointerUp);
      window.removeEventListener("blur", onBlur);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, []);

  React.useEffect(
    () => () => {
      stopRaf();
      if (resetTimer.current !== null) window.clearTimeout(resetTimer.current);
    },
    []
  );

  const confirmed = status === "confirmed";
  const holding = status === "holding";

  return (
    <>
      <button
        ref={ref}
        type="button"
        disabled={disabled}
        aria-describedby={undefined}
        onPointerDown={(event) => {
          onPointerDownProp?.(event);
          if (event.defaultPrevented || event.button !== 0) return;
          event.currentTarget.setPointerCapture?.(event.pointerId);
          startHold();
        }}
        onPointerUp={(event) => {
          releaseHold();
          onPointerUpProp?.(event);
        }}
        onPointerCancel={(event) => {
          releaseHold();
          onPointerCancelProp?.(event);
        }}
        onKeyDown={(event) => {
          onKeyDownProp?.(event);
          if (event.defaultPrevented) return;
          if (event.key !== " " && event.key !== "Enter") return;
          event.preventDefault();
          if (event.repeat) return;
          startHold();
        }}
        onKeyUp={(event) => {
          onKeyUpProp?.(event);
          if (event.key !== " " && event.key !== "Enter") return;
          event.preventDefault();
          releaseHold();
        }}
        onBlur={(event) => {
          releaseHold();
          onBlurProp?.(event);
        }}
        onClick={(event) => event.preventDefault()}
        className={cn(
          "group relative inline-flex h-10 select-none items-center justify-center gap-2 overflow-hidden rounded-lg border px-4 text-sm font-medium",
          "transition-[color,border-color,background-color,opacity] duration-base ease-out motion-reduce:transition-none",
          "disabled:pointer-events-none disabled:opacity-50",
          variant === "danger"
            ? "border-danger/35 bg-danger/5 text-danger hover:border-danger/60"
            : "border-line-strong bg-surface text-foreground hover:border-foreground/40",
          focusRing,
          className
        )}
        {...props}
      >
        <span
          ref={fillRef}
          aria-hidden="true"
          className={cn(
            "pointer-events-none absolute inset-0 origin-left",
            variant === "danger" ? "bg-danger/18" : "bg-soft-strong"
          )}
          style={{ transform: "scaleX(0)" }}
        />
        <span className="relative z-[1] inline-flex size-4 shrink-0 items-center justify-center">
          {confirmed ? (
            <Check className="size-4" aria-hidden="true" />
          ) : (
            <svg viewBox="0 0 24 24" className="size-4 -rotate-90" aria-hidden="true">
              <circle
                cx="12"
                cy="12"
                r="9"
                fill="none"
                stroke="currentColor"
                strokeOpacity="0.22"
                strokeWidth="2.5"
              />
              <circle
                ref={ringRef}
                cx="12"
                cy="12"
                r="9"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.5"
                strokeLinecap="round"
                pathLength="100"
                strokeDasharray="100"
                strokeDashoffset="100"
              />
            </svg>
          )}
        </span>
        <span className="relative z-[1]">
          {confirmed ? confirmedLabel : label}
        </span>
        {holding ? (
          <span className="relative z-[1] inline-flex items-center gap-1 font-mono text-[10px] uppercase tracking-[0.08em] opacity-65">
            <RotateCcw className="size-3" aria-hidden="true" />
            release to cancel
          </span>
        ) : null}
      </button>
      <span role="status" aria-live="polite" className="sr-only">
        {live}
      </span>
    </>
  );
});

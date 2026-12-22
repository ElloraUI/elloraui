"use client";

import * as React from "react";
import { Check, RotateCcw } from "lucide-react";

import { announce } from "../lib/a11y";
import { cn } from "../lib/cn";
import { focusRing } from "../lib/focus-ring";
import { usePrefersReducedMotion } from "../lib/motion";
import { progressAtTime } from "../lib/physics";
import { useInViewPause } from "../lib/spatial";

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
 * quickly when released early, or snaps to zero when reduced motion is set.
 *
 * The button width never changes while holding: the cancel hint is laid out
 * in the same grid cell as the label and only its opacity changes. Progress
 * is exposed to assistive tech through a polite live region, `aria-busy`
 * while holding, and an imperative `role="progressbar"` meter that updates
 * without re-rendering on every frame.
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
  const reduced = usePrefersReducedMotion();
  const [status, setStatus] = React.useState<
    "idle" | "holding" | "confirmed"
  >("idle");
  const [live, setLive] = React.useState("");
  const statusRef = React.useRef(status);
  statusRef.current = status;
  const holdingRef = React.useRef(false);
  const buttonRef = React.useRef<HTMLButtonElement | null>(null);
  const fillRef = React.useRef<HTMLSpanElement | null>(null);
  const dropRef = React.useRef<HTMLSpanElement | null>(null);
  const meterRef = React.useRef<HTMLSpanElement | null>(null);
  const progressRef = React.useRef(0);
  const rafRef = React.useRef<number | null>(null);
  const resetTimer = React.useRef<number | null>(null);
  const startTimeRef = React.useRef(0);
  const onConfirmRef = React.useRef(onConfirm);
  const reducedRef = React.useRef(reduced);
  onConfirmRef.current = onConfirm;
  reducedRef.current = reduced;

  const inView = useInViewPause(buttonRef);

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

  const stopRaf = React.useCallback(() => {
    if (rafRef.current !== null) {
      window.cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
  }, []);

  const applyProgress = React.useCallback((progress: number) => {
    progressRef.current = progress;
    if (fillRef.current) {
      fillRef.current.style.transform = `scaleX(${progress.toFixed(4)})`;
    }
    if (dropRef.current) {
      dropRef.current.style.clipPath = `inset(${((1 - progress) * 100).toFixed(1)}% 0 0 0)`;
    }
    if (meterRef.current) {
      meterRef.current.setAttribute(
        "aria-valuenow",
        String(Math.round(progress * 100))
      );
    }
  }, []);

  const reset = React.useCallback(() => {
    if (resetTimer.current !== null) {
      window.clearTimeout(resetTimer.current);
      resetTimer.current = null;
    }
    stopRaf();
    holdingRef.current = false;
    applyProgress(0);
    setStatus("idle");
    setLive("");
  }, [applyProgress, stopRaf]);

  const complete = React.useCallback(() => {
    stopRaf();
    holdingRef.current = false;
    applyProgress(1);
    setStatus("confirmed");
    setLive(confirmedLabel);
    announce(confirmedLabel);
    try {
      if (typeof navigator !== "undefined" && "vibrate" in navigator) {
        navigator.vibrate?.(12);
      }
    } catch {
      // Haptics are best-effort.
    }
    try {
      const result = onConfirmRef.current?.();
      if (result && typeof (result as Promise<void>).catch === "function") {
        (result as Promise<void>).catch(() => {});
      }
    } catch {
      // The action owns its error handling; the hold still completes.
    }
    resetTimer.current = window.setTimeout(reset, resetDelay);
  }, [applyProgress, confirmedLabel, reset, resetDelay, stopRaf]);

  const animateHold = React.useCallback(
    (time: number) => {
      rafRef.current = null;
      if (!holdingRef.current) return;
      const progress = progressAtTime(
        time,
        startTimeRef.current,
        Math.max(duration, 1)
      );
      applyProgress(progress);
      if (progress >= 1) {
        complete();
      } else {
        rafRef.current = window.requestAnimationFrame(animateHold);
      }
    },
    [applyProgress, complete, duration]
  );

  const startHold = () => {
    if (
      disabled ||
      holdingRef.current ||
      statusRef.current === "confirmed"
    ) {
      return;
    }
    if (resetTimer.current !== null) {
      window.clearTimeout(resetTimer.current);
      resetTimer.current = null;
    }
    stopRaf();
    holdingRef.current = true;
    setStatus("holding");
    setLive("Keep holding to confirm");
    announce("Keep holding to confirm");
    startTimeRef.current =
      performance.now() - progressRef.current * duration;
    rafRef.current = window.requestAnimationFrame(animateHold);
  };

  const releaseHold = React.useCallback(() => {
    if (!holdingRef.current) return;
    holdingRef.current = false;
    stopRaf();
    setStatus("idle");
    setLive("Confirmation cancelled");
    announce("Confirmation cancelled");

    if (reducedRef.current) {
      applyProgress(0);
      return;
    }

    let last = performance.now();
    const reverse = (time: number) => {
      rafRef.current = null;
      const dt = Math.min(Math.max((time - last) / 1000, 0), 0.05);
      last = time;
      const next = progressRef.current * Math.exp(-dt * 16);
      if (next <= 0.01) {
        applyProgress(0);
        return;
      }
      applyProgress(next);
      rafRef.current = window.requestAnimationFrame(reverse);
    };
    rafRef.current = window.requestAnimationFrame(reverse);
  }, [applyProgress, stopRaf]);

  const releaseRef = React.useRef(releaseHold);
  releaseRef.current = releaseHold;

  React.useEffect(() => {
    if (!inView && holdingRef.current) releaseRef.current();
  }, [inView]);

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
      stopRaf();
      if (resetTimer.current !== null) window.clearTimeout(resetTimer.current);
    };
  }, [stopRaf]);

  const confirmed = status === "confirmed";
  const holding = status === "holding";

  return (
    <>
      <button
        ref={setButtonRef}
        type="button"
        disabled={disabled}
        aria-busy={holding || undefined}
        data-state={status}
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
          "group relative inline-flex h-11 min-w-11 select-none items-center justify-center gap-2 overflow-hidden rounded-lg border px-4 text-sm font-medium",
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
            "pointer-events-none absolute inset-0 origin-left transition-colors duration-fast ease-out",
            variant === "danger" ? "bg-danger/18" : "bg-soft-strong"
          )}
          style={{ transform: "scaleX(0)" }}
        />
        <span
          className="relative z-[1] inline-flex size-4 shrink-0 items-center justify-center"
          aria-hidden="true"
        >
          {confirmed ? (
            <Check className="size-4" />
          ) : (
            <span
              className={cn(
                "relative inline-flex size-4 items-center justify-center overflow-hidden rounded-full border",
                variant === "danger" ? "border-danger/40" : "border-line-strong"
              )}
            >
              <span
                ref={dropRef}
                className={cn(
                  "absolute inset-0 rounded-full",
                  variant === "danger" ? "bg-danger/70" : "bg-foreground/70"
                )}
                style={{ clipPath: "inset(100% 0 0 0)" }}
              />
            </span>
          )}
        </span>
        <span className="relative z-[1] grid">
          <span className="col-start-1 row-start-1 inline-flex items-center justify-center">
            {confirmed ? confirmedLabel : label}
          </span>
          <span
            aria-hidden="true"
            className={cn(
              "pointer-events-none col-start-1 row-start-1 inline-flex items-center justify-center gap-1 font-mono text-[10px] uppercase tracking-[0.08em] transition-opacity duration-fast ease-out motion-reduce:transition-none",
              holding ? "opacity-65" : "opacity-0"
            )}
          >
            <RotateCcw className="size-3" />
            release to cancel
          </span>
        </span>
      </button>
      <span
        ref={meterRef}
        role="progressbar"
        aria-label="Hold to confirm progress"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={0}
        className="sr-only"
      />
      <span role="status" aria-live="polite" className="sr-only">
        {live}
      </span>
    </>
  );
});

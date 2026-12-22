"use client";

import * as React from "react";
import { Check } from "lucide-react";

import { Button, type ButtonProps } from "./button";
import { announce } from "../lib/a11y";
import { cn } from "../lib/cn";
import { usePrefersReducedMotion } from "../lib/motion";
import { useInViewPause } from "../lib/spatial";

type Phase = "idle" | "running" | "complete";

export interface ButtonToProgressProps
  extends Omit<
    ButtonProps,
    "children" | "loading" | "effect" | "onClick" | "variant" | "size"
  > {
  /** Resting label. */
  label: string;
  /** Label shown while the run is in progress. Defaults to `label`. */
  progressLabel?: string;
  /** Label shown briefly when the run reaches 100%. */
  completeLabel?: string;
  /** How long a run takes, in milliseconds. */
  duration?: number;
  /** How long the completed state stays visible before resetting, in ms. */
  resetDelay?: number;
  /** Called when the progress reaches 100%. */
  onComplete?: () => void;
  /** Called when a run starts. */
  onStart?: () => void;
  /** Called when a run is cancelled with Escape. */
  onCancel?: () => void;
  /** Live-region message announced when a run starts. */
  startAnnouncement?: string;
  /** Live-region message announced when a run completes. */
  completeAnnouncement?: string;
  /** Visual treatment forwarded to the underlying Button. */
  variant?: ButtonProps["variant"];
  /** Size forwarded to the underlying Button. */
  size?: ButtonProps["size"];
}

/**
 * ButtonToProgress — a Button that turns into its own determinate progress
 * indicator when activated.
 *
 * The label, percentage and completion mark share one grid cell, so the
 * button keeps a stable width through every phase. Only opacity, transform
 * and the `scaleX` fill animate; no width or height keyframes are involved.
 * Runs are driven by a rAF loop kept in refs (updating the fill and the
 * `role="progressbar"` value imperatively), pause while off-screen or the
 * tab is hidden, and reduce to a simple timed transition under
 * `prefers-reduced-motion`.
 */
export const ButtonToProgress = React.forwardRef<
  HTMLButtonElement,
  ButtonToProgressProps
>(function ButtonToProgress(
  {
    label,
    progressLabel,
    completeLabel = "Done",
    duration = 2400,
    resetDelay = 1600,
    onComplete,
    onStart,
    onCancel,
    startAnnouncement,
    completeAnnouncement,
    variant = "primary",
    size = "md",
    disabled,
    className,
    onKeyDown,
    ...props
  },
  ref
) {
  const reduced = usePrefersReducedMotion();
  const [phase, setPhase] = React.useState<Phase>("idle");
  const [live, setLive] = React.useState("");

  const buttonRef = React.useRef<HTMLButtonElement | null>(null);
  const fillRef = React.useRef<HTMLSpanElement | null>(null);
  const percentRef = React.useRef<HTMLSpanElement | null>(null);
  const meterRef = React.useRef<HTMLSpanElement | null>(null);
  const progressRef = React.useRef(0);
  const rafRef = React.useRef<number | null>(null);
  const lastTimeRef = React.useRef(0);
  const resetTimerRef = React.useRef<number | null>(null);
  const phaseRef = React.useRef<Phase>("idle");
  const callbacks = React.useRef({ onComplete, onStart, onCancel });
  callbacks.current = { onComplete, onStart, onCancel };
  const messages = React.useRef({
    startAnnouncement: startAnnouncement ?? `${label} started`,
    completeAnnouncement: completeAnnouncement ?? `${completeLabel}`,
  });
  messages.current = {
    startAnnouncement: startAnnouncement ?? `${label} started`,
    completeAnnouncement: completeAnnouncement ?? `${completeLabel}`,
  };
  const reducedRef = React.useRef(reduced);
  reducedRef.current = reduced;
  const durationRef = React.useRef(Math.max(duration, 1));
  durationRef.current = Math.max(duration, 1);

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

  const applyProgress = React.useCallback((progress: number) => {
    const clamped = Math.min(1, Math.max(0, progress));
    progressRef.current = clamped;
    if (fillRef.current) {
      fillRef.current.style.transform = `scaleX(${clamped.toFixed(4)})`;
    }
    if (percentRef.current) {
      percentRef.current.textContent = `${Math.round(clamped * 100)}%`;
    }
    if (meterRef.current) {
      meterRef.current.setAttribute(
        "aria-valuenow",
        String(Math.round(clamped * 100))
      );
    }
  }, []);

  const stopRaf = React.useCallback(() => {
    if (rafRef.current !== null) {
      window.cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
  }, []);

  const clearResetTimer = React.useCallback(() => {
    if (resetTimerRef.current !== null) {
      window.clearTimeout(resetTimerRef.current);
      resetTimerRef.current = null;
    }
  }, []);

  const finish = React.useCallback(() => {
    stopRaf();
    applyProgress(1);
    phaseRef.current = "complete";
    setPhase("complete");
    setLive(messages.current.completeAnnouncement);
    announce(messages.current.completeAnnouncement);
    try {
      callbacks.current.onComplete?.();
    } catch {
      // The caller owns its errors; the phase still completes.
    }
    clearResetTimer();
    resetTimerRef.current = window.setTimeout(() => {
      resetTimerRef.current = null;
      phaseRef.current = "idle";
      applyProgress(0);
      setPhase("idle");
      setLive("");
    }, Math.max(resetDelay, 0));
  }, [applyProgress, clearResetTimer, resetDelay, stopRaf]);

  const tick = React.useCallback(
    (time: number) => {
      rafRef.current = null;
      if (phaseRef.current !== "running") return;
      const dt = Math.min(Math.max((time - lastTimeRef.current) / 1000, 0), 0.064);
      lastTimeRef.current = time;
      const next = Math.min(
        1,
        progressRef.current + (dt * 1000) / durationRef.current
      );
      applyProgress(next);
      if (next >= 1) {
        finish();
      } else {
        rafRef.current = window.requestAnimationFrame(tick);
      }
    },
    [applyProgress, finish]
  );

  const startLoop = React.useCallback(() => {
    if (rafRef.current !== null) return;
    lastTimeRef.current = performance.now();
    rafRef.current = window.requestAnimationFrame(tick);
  }, [tick]);

  const start = () => {
    if (disabled || phaseRef.current !== "idle") return;
    clearResetTimer();
    phaseRef.current = "running";
    setPhase("running");
    setLive(messages.current.startAnnouncement);
    announce(messages.current.startAnnouncement);
    applyProgress(0);
    try {
      callbacks.current.onStart?.();
    } catch {
      // Starting callbacks are isolated from the progress clock.
    }

    if (reducedRef.current) {
      resetTimerRef.current = window.setTimeout(() => {
        if (phaseRef.current === "running") finish();
      }, durationRef.current);
      return;
    }
    startLoop();
  };

  const cancel = React.useCallback(() => {
    if (phaseRef.current !== "running") return;
    stopRaf();
    clearResetTimer();
    phaseRef.current = "idle";
    applyProgress(0);
    setPhase("idle");
    setLive("Cancelled");
    announce("Cancelled");
    try {
      callbacks.current.onCancel?.();
    } catch {
      // Cancellation is best-effort.
    }
  }, [applyProgress, clearResetTimer, stopRaf]);

  // Pause the frame loop while off-screen or hidden, then resume from the
  // saved progress without losing the accumulated fraction.
  React.useEffect(() => {
    if (phaseRef.current !== "running") return;
    if (!inView) {
      stopRaf();
      return;
    }
    if (reducedRef.current) return;
    if (rafRef.current === null) startLoop();
  }, [inView, startLoop, stopRaf]);

  React.useEffect(
    () => () => {
      stopRaf();
      clearResetTimer();
    },
    [clearResetTimer, stopRaf]
  );

  const running = phase === "running";
  const complete = phase === "complete";
  const resolvedProgressLabel = progressLabel ?? label;

  return (
    <>
      <Button
        ref={setButtonRef}
        type="button"
        variant={variant}
        size={size}
        disabled={disabled}
        aria-disabled={running || undefined}
        aria-busy={running || undefined}
        data-phase={phase}
        className={cn("relative overflow-hidden", className)}
        onClick={(event) => {
          if (phaseRef.current !== "idle") {
            event.preventDefault();
            return;
          }
          start();
        }}
        onKeyDown={(event) => {
          onKeyDown?.(event);
          if (event.defaultPrevented) return;
          if (event.key === "Escape" && phaseRef.current === "running") {
            event.preventDefault();
            cancel();
          }
        }}
        {...props}
      >
        <span
          ref={fillRef}
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 origin-left bg-accent-foreground/20"
          style={{ transform: "scaleX(0)" }}
        />
        <span className="relative z-[1] grid place-items-center">
          <span
            aria-hidden={phase !== "idle" || undefined}
            className={cn(
              "col-start-1 row-start-1 inline-flex items-center justify-center transition-[opacity,transform] duration-fast ease-out motion-reduce:transition-none",
              phase === "idle"
                ? "translate-y-0 opacity-100"
                : "pointer-events-none translate-y-1 opacity-0"
            )}
          >
            {label}
          </span>
          <span
            aria-hidden={!running || undefined}
            className={cn(
              "col-start-1 row-start-1 inline-flex w-full items-center justify-between gap-4 transition-[opacity,transform] duration-fast ease-out motion-reduce:transition-none",
              running
                ? "translate-y-0 opacity-100"
                : "pointer-events-none translate-y-1 opacity-0"
            )}
          >
            <span className="truncate">{resolvedProgressLabel}</span>
            <span
              ref={percentRef}
              className="shrink-0 font-mono text-[11px] tabular-nums opacity-80"
            >
              0%
            </span>
          </span>
          <span
            aria-hidden={!complete || undefined}
            className={cn(
              "col-start-1 row-start-1 inline-flex items-center justify-center gap-2 transition-[opacity,transform] duration-fast ease-out motion-reduce:transition-none",
              complete
                ? "translate-y-0 opacity-100"
                : "pointer-events-none translate-y-1 opacity-0"
            )}
          >
            <Check aria-hidden="true" className="size-4" />
            {completeLabel}
          </span>
        </span>
      </Button>
      <span
        ref={meterRef}
        role="progressbar"
        aria-label={`${label} progress`}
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

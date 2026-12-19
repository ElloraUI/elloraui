"use client";

import * as React from "react";
import { Heart } from "lucide-react";

import { useControllableState } from "../lib/a11y";
import { cn } from "../lib/cn";
import { focusRing } from "../lib/focus-ring";
import { usePrefersReducedMotion } from "../lib/motion";

/** Payload passed to `ReactionButton`'s `onChange`. */
export interface ReactionChange {
  /** New active state after the click. */
  active: boolean;
  /** Optimistic count after the click. */
  count: number;
}

export interface ReactionButtonProps
  extends Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, "onChange" | "children"> {
  /** Current reaction count. */
  count: number;
  /** Controlled active state. */
  active?: boolean;
  /** Initial active state when uncontrolled. */
  defaultActive?: boolean;
  /** Called optimistically when the reaction toggles. */
  onChange?: (next: ReactionChange) => void;
  /** Accessible action label (e.g. "Like"). */
  label?: string;
}

const PARTICLE_COUNT = 8;

function RollingNumber({
  value,
  reduced,
}: {
  value: number;
  reduced: boolean;
}) {
  const digits = String(Math.max(0, value)).split("");
  return (
    <span
      aria-hidden="true"
      className="inline-flex h-[1.1em] items-end overflow-hidden text-sm font-medium leading-none tabular-nums"
    >
      {digits.map((digit, index) => (
        <span
          key={index}
          className="relative inline-block h-[1.1em] w-[0.62em] overflow-hidden"
        >
          <span
            className={cn(
              "absolute left-0 top-0 flex w-full flex-col",
              !reduced &&
                "transition-transform duration-slow ease-spring-soft will-change-transform"
            )}
            style={{ transform: `translate3d(0, -${(Number(digit) * 1.1).toFixed(1)}em, 0)` }}
          >
            {Array.from({ length: 10 }, (_, number) => (
              <span
                key={number}
                className="flex h-[1.1em] w-full items-center justify-center"
              >
                {number}
              </span>
            ))}
          </span>
        </span>
      ))}
    </span>
  );
}

/**
 * ReactionButton — a like/reaction toggle with rolling odometer digits, a
 * quick icon pop and a self-cleaning radial particle burst that only fires
 * when switching into the active state. Supports optimistic updates.
 */
export const ReactionButton = React.forwardRef<
  HTMLButtonElement,
  ReactionButtonProps
>(function ReactionButton(
  {
    className,
    count,
    active,
    defaultActive = false,
    onChange,
    onClick,
    label = "Like",
    disabled,
    type = "button",
    ...props
  },
  ref
) {
  const reduced = usePrefersReducedMotion();
  const [isActive, setActive] = useControllableState<boolean>({
    value: active,
    defaultValue: defaultActive,
    name: "ReactionButton",
  });
  const [displayCount, setDisplayCount] = React.useState(count);
  const [burstKey, setBurstKey] = React.useState(0);
  const [live, setLive] = React.useState("");
  const burstTimer = React.useRef<number | null>(null);

  React.useEffect(() => {
    setDisplayCount(count);
  }, [count]);

  React.useEffect(
    () => () => {
      if (burstTimer.current !== null) window.clearTimeout(burstTimer.current);
    },
    []
  );

  const handleClick = (event: React.MouseEvent<HTMLButtonElement>) => {
    if (disabled) return;
    const nextActive = !isActive;
    const nextCount = Math.max(0, displayCount + (nextActive ? 1 : -1));
    setActive(nextActive);
    setDisplayCount(nextCount);
    setLive(`${label}${nextActive ? " added" : " removed"}, ${nextCount}`);
    if (nextActive) {
      setBurstKey((key) => key + 1);
      if (burstTimer.current !== null) window.clearTimeout(burstTimer.current);
      burstTimer.current = window.setTimeout(() => {
        setBurstKey(0);
        burstTimer.current = null;
      }, 680);
    }
    onChange?.({ active: nextActive, count: nextCount });
    onClick?.(event);
  };

  return (
    <>
      <button
        ref={ref}
        type={type}
        disabled={disabled}
        aria-pressed={isActive}
        aria-label={`${label}, ${displayCount}`}
        onClick={handleClick}
        className={cn(
          "group relative inline-flex h-9 select-none items-center gap-2 rounded-full border px-3.5 text-sm font-medium",
          "transition-[background-color,border-color,color,transform] duration-base ease-out active:scale-[0.96] motion-reduce:transition-none",
          "disabled:pointer-events-none disabled:opacity-50",
          isActive
            ? "border-foreground/25 bg-soft text-foreground"
            : "border-line bg-surface text-muted hover:border-line-strong hover:text-foreground",
          focusRing,
          className
        )}
        {...props}
      >
        <span className="relative inline-flex size-4 items-center justify-center">
          {burstKey > 0 ? (
            <span
              key={burstKey}
              aria-hidden="true"
              className="pointer-events-none absolute left-1/2 top-1/2 size-0"
            >
              {Array.from({ length: PARTICLE_COUNT }, (_, index) => {
                const angle = (index / PARTICLE_COUNT) * Math.PI * 2;
                const distance = 18 + (index % 2) * 6;
                return (
                  <span
                    key={index}
                    className="reaction-particle absolute left-0 top-0 size-1 rounded-full bg-current"
                    style={{
                      ["--tx" as string]: `${(Math.cos(angle) * distance).toFixed(1)}px`,
                      ["--ty" as string]: `${(Math.sin(angle) * distance).toFixed(1)}px`,
                    }}
                  />
                );
              })}
            </span>
          ) : null}
          <Heart
            aria-hidden="true"
            className={cn(
              "size-4 transition-colors duration-fast",
              isActive && "reaction-icon--active"
            )}
            fill={isActive ? "currentColor" : "none"}
            strokeWidth={1.8}
          />
        </span>
        <RollingNumber value={displayCount} reduced={reduced} />
      </button>
      <span role="status" aria-live="polite" className="sr-only">
        {live}
      </span>
    </>
  );
});


"use client";

import { animate, useInView, useReducedMotion } from "framer-motion";
import { useEffect, useRef } from "react";

import { MOTION } from "@/lib/motion";
import { cn } from "@/lib/cn";

export interface NumberTickerProps {
  value: number;
  decimals?: number;
  prefix?: string;
  suffix?: string;
  locale?: string;
  className?: string;
  /** Animate only when the number scrolls into view. */
  startOnView?: boolean;
  duration?: number;
}

/**
 * Counts up to a value when it enters the viewport. The final value is rendered
 * on the server, so there is no layout shift and reduced-motion users simply
 * keep the final number.
 */
export function NumberTicker({
  value,
  decimals = 0,
  prefix = "",
  suffix = "",
  locale = "en-US",
  className,
  startOnView = true,
  duration = 1.6,
}: NumberTickerProps) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, margin: "-40px" });
  const reduceMotion = useReducedMotion();
  const formatter = new Intl.NumberFormat(locale, {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  });
  const finalText = `${prefix}${formatter.format(value)}${suffix}`;

  useEffect(() => {
    const node = ref.current;
    if (!node) return;

    if (reduceMotion || (startOnView && !inView)) {
      node.textContent = finalText;
      return;
    }

    node.textContent = `${prefix}${formatter.format(0)}${suffix}`;

    const controls = animate(0, value, {
      duration,
      ease: MOTION.ease,
      onUpdate(latest) {
        node.textContent = `${prefix}${formatter.format(latest)}${suffix}`;
      },
    });

    return () => controls.stop();
    // `formatter` is derived from `locale` and `decimals`; the dependencies
    // below cover every input without rebuilding the animation per render.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [inView, value, prefix, suffix, decimals, locale, duration, startOnView, reduceMotion, finalText]);

  return (
    <span className={cn("tabular-nums", className)}>
      <span className="sr-only">{finalText}</span>
      <span ref={ref} aria-hidden="true">
        {finalText}
      </span>
    </span>
  );
}

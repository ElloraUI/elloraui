"use client";

import * as React from "react";

import { cn } from "../lib/cn";
import { usePrefersReducedMotion } from "../lib/motion";

import { Card, type CardPadding } from "./card";

/**
 * SpotlightCard — a cursor-reactive surface with a radial spotlight and a
 * softly illuminated border.
 *
 * Pointer movement writes to DOM styles via refs: no React state, no
 * per-frame re-renders. The spotlight and halo stay inside the card
 * (`overflow-hidden`) and fade out with `prefers-reduced-motion`.
 *
 * Colours are neutral (`--foreground`) so the effect stays restrained in both
 * themes — no neon, no blue tint.
 */

export interface SpotlightCardProps
  extends Omit<React.HTMLAttributes<HTMLDivElement>, "children"> {
  children: React.ReactNode;
  /** Spotlight colour. Defaults to the theme foreground. */
  spotlightColor?: string;
  /** Spotlight opacity, 0–1. */
  spotlightIntensity?: number;
  /** Spotlight radius in pixels. */
  spotlightRadius?: number;
  /** Render the soft outer halo layer. */
  glow?: boolean;
  /** Card padding scale. */
  padding?: CardPadding;
}

const clamp = (value: number, min: number, max: number) =>
  Math.min(max, Math.max(min, value));

export const SpotlightCard = React.forwardRef<
  HTMLDivElement,
  SpotlightCardProps
>(
  function SpotlightCard(
    {
      children,
      className,
      style,
      spotlightColor = "var(--foreground)",
      spotlightIntensity = 0.10,
      spotlightRadius = 300,
      glow = true,
      padding = "md",
      onPointerMove,
      onPointerEnter,
      onPointerLeave,
      onPointerCancel,
      ...props
    },
    ref
  ) {
    const reducedMotion = usePrefersReducedMotion();

    const cardRef = React.useRef<HTMLDivElement>(null);
    const spotlightRef = React.useRef<HTMLSpanElement>(null);
    const haloRef = React.useRef<HTMLSpanElement>(null);

    const pointer = React.useRef({ x: 0.5, y: 0.5 });
    const inside = React.useRef(false);

    const safeIntensity = clamp(spotlightIntensity, 0, 0.6);
    const safeRadius = clamp(spotlightRadius, 120, 900);
    const showLayers = !reducedMotion;

    const reset = React.useCallback(() => {
      if (spotlightRef.current) {
        spotlightRef.current.style.transition = "opacity 0.4s ease";
        spotlightRef.current.style.opacity = "0";
      }
      if (haloRef.current) {
        haloRef.current.style.transition = "opacity 0.4s ease";
        haloRef.current.style.opacity = "0";
      }
      inside.current = false;
      pointer.current = { x: 0.5, y: 0.5 };
    }, []);

    React.useEffect(() => {
      if (reducedMotion) reset();
    }, [reducedMotion, reset]);

    function apply() {
      const x = `${pointer.current.x * 100}%`;
      const y = `${pointer.current.y * 100}%`;

      if (spotlightRef.current) {
        spotlightRef.current.style.left = x;
        spotlightRef.current.style.top = y;
        spotlightRef.current.style.background = `radial-gradient(${safeRadius}px circle at ${x} ${y}, ${spotlightColor}, transparent 70%)`;
        spotlightRef.current.style.opacity = String(
          inside.current ? safeIntensity : 0
        );
      }
      if (haloRef.current) {
        haloRef.current.style.left = x;
        haloRef.current.style.top = y;
        haloRef.current.style.opacity = String(
          inside.current ? safeIntensity * 0.35 : 0
        );
      }
    }

    function handlePointerEnter(event: React.PointerEvent<HTMLDivElement>) {
      onPointerEnter?.(event);
      if (reducedMotion || event.pointerType === "touch") return;

      inside.current = true;
      pointer.current = { x: 0.5, y: 0.5 };
      apply();
    }

    function handlePointerMove(event: React.PointerEvent<HTMLDivElement>) {
      onPointerMove?.(event);
      if (reducedMotion || event.pointerType === "touch") return;

      const rect = event.currentTarget.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;

      pointer.current = {
        x: clamp((event.clientX - rect.left) / rect.width, 0, 1),
        y: clamp((event.clientY - rect.top) / rect.height, 0, 1),
      };

      apply();
    }

    function handlePointerLeave(event: React.PointerEvent<HTMLDivElement>) {
      onPointerLeave?.(event);
      reset();
    }

    function handlePointerCancel(event: React.PointerEvent<HTMLDivElement>) {
      onPointerCancel?.(event);
      reset();
    }

    return (
      <Card
        ref={ref}
        padding={padding}
        className={cn(
          "relative overflow-hidden border border-line transition-[border-color,box-shadow] duration-base ease-standard",
          "hover:border-line-strong hover:shadow-sm focus-within:border-line-strong",
          "motion-reduce:transition-none",
          className
        )}
        style={style}
        onPointerEnter={handlePointerEnter}
        onPointerMove={handlePointerMove}
        onPointerLeave={handlePointerLeave}
        onPointerCancel={handlePointerCancel}
        {...props}
      >
        {showLayers && glow ? (
          <span
            ref={haloRef}
            aria-hidden="true"
            className="pointer-events-none absolute -inset-1 z-0 rounded-[inherit] blur-3xl"
            style={{
              background: `radial-gradient(600px circle at 50% 50%, color-mix(in srgb, ${spotlightColor}, transparent 80%), transparent)`,
              opacity: 0,
              transition: "none",
            }}
          />
        ) : null}

        {showLayers ? (
          <span
            ref={spotlightRef}
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 z-10 rounded-[inherit]"
            style={{
              background: `radial-gradient(${safeRadius}px circle at 50% 50%, ${spotlightColor}, transparent 70%)`,
              opacity: 0,
              transition: "none",
            }}
          />
        ) : null}

        <div className="relative z-20">{children}</div>
      </Card>
    );
  }
);

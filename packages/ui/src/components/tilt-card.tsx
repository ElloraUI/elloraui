"use client";

import * as React from "react";

import { cn } from "../lib/cn";
import { usePrefersReducedMotion } from "../lib/motion";

import { Card, type CardPadding } from "./card";

/**
 * TiltCard — a pointer-reactive 3D surface.
 *
 * Pointer movement writes directly to DOM styles via refs: no React state
 * updates, no layout reads, no per-frame re-renders. The card resets with a
 * spring-like CSS transition when the pointer leaves.
 *
 * Touch input and `prefers-reduced-motion` keep the static card. The card is
 * a visual wrapper only — put real links or buttons inside it.
 *
 * Depends on nothing but `@elloraui/ui` tokens (no motion library).
 */

export interface TiltCardProps
  extends Omit<React.HTMLAttributes<HTMLDivElement>, "children"> {
  children: React.ReactNode;
  /** Maximum rotation in degrees. Clamped to 0–24 to keep the card stable. */
  maxTilt?: number;
  /** CSS perspective distance in pixels. */
  perspective?: number;
  /** Scale applied while the pointer is inside the card. */
  hoverScale?: number;
  /** Render the cursor-following spotlight layer. */
  spotlight?: boolean;
  /** Spotlight colour; defaults to the theme foreground. */
  spotlightColor?: string;
  /** Spotlight radius in pixels. */
  spotlightRadius?: number;
  /** Maximum spotlight opacity. */
  spotlightOpacity?: number;
  /** Render the diagonal glare layer. */
  glare?: boolean;
  /** Card padding scale. */
  padding?: CardPadding;
}

const clamp = (value: number, min: number, max: number) =>
  Math.min(max, Math.max(min, value));

const resetTransition =
  "transform 0.55s cubic-bezier(0.34, 1.56, 0.64, 1), opacity 0.4s ease";

export const TiltCard = React.forwardRef<HTMLDivElement, TiltCardProps>(
  function TiltCard(
    {
      children,
      className,
      style,
      maxTilt = 8,
      perspective = 1000,
      hoverScale = 1.015,
      spotlight = true,
      spotlightColor = "var(--foreground)",
      spotlightRadius = 280,
      spotlightOpacity = 0.12,
      glare = true,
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
    const surfaceRef = React.useRef<HTMLDivElement>(null);
    const spotlightRef = React.useRef<HTMLSpanElement>(null);
    const glareRef = React.useRef<HTMLSpanElement>(null);

    const pointer = React.useRef({ x: 0.5, y: 0.5 }); // normalized 0–1
    const inside = React.useRef(false);

    const safeMaxTilt = clamp(maxTilt, 0, 24);
    const safePerspective = clamp(perspective, 200, 3000);
    const safeScale = clamp(hoverScale, 1, 1.08);
    const safeSpotRadius = clamp(spotlightRadius, 80, 800);
    const safeSpotOpacity = clamp(spotlightOpacity, 0, 0.6);

    const showSpotlight = spotlight && !reducedMotion;
    const showGlare = glare && !reducedMotion;

    // Reset every animated layer to rest. Called on leave and when reduced
    // motion is toggled on.
    const reset = React.useCallback(() => {
      const surface = surfaceRef.current;
      if (surface) {
        surface.style.transition = resetTransition;
        surface.style.transform = "rotateX(0deg) rotateY(0deg) scale(1)";
      }
      if (spotlightRef.current) {
        spotlightRef.current.style.transition = "opacity 0.4s ease";
        spotlightRef.current.style.opacity = "0";
      }
      if (glareRef.current) {
        glareRef.current.style.transition = "opacity 0.4s ease";
        glareRef.current.style.opacity = "0";
      }
      inside.current = false;
      pointer.current = { x: 0.5, y: 0.5 };
    }, []);

    React.useEffect(() => {
      if (reducedMotion) reset();
    }, [reducedMotion, reset]);

    function apply() {
      const surface = surfaceRef.current;
      if (!surface) return;

      const sx = (pointer.current.x - 0.5) * 2; // -1 to 1
      const sy = (0.5 - pointer.current.y) * 2;
      const scale = inside.current ? safeScale : 1;

      surface.style.transition = "none";
      surface.style.transform = `rotateX(${sy * safeMaxTilt}deg) rotateY(${sx * safeMaxTilt}deg) scale(${scale})`;

      if (spotlightRef.current) {
        spotlightRef.current.style.left = `${pointer.current.x * 100}%`;
        spotlightRef.current.style.top = `${pointer.current.y * 100}%`;
      }
      if (glareRef.current) {
        glareRef.current.style.backgroundPosition = `${pointer.current.x * 100}% ${pointer.current.y * 100}%`;
      }
    }

    function handlePointerEnter(event: React.PointerEvent<HTMLDivElement>) {
      onPointerEnter?.(event);
      if (reducedMotion || event.pointerType === "touch") return;

      inside.current = true;
      pointer.current = { x: 0.5, y: 0.5 };

      const surface = surfaceRef.current;
      if (surface) {
        surface.style.transition = "none";
        surface.style.transform = `rotateX(0deg) rotateY(0deg) scale(${safeScale})`;
      }
      if (spotlightRef.current) {
        spotlightRef.current.style.transition = "none";
        spotlightRef.current.style.opacity = String(safeSpotOpacity);
        spotlightRef.current.style.left = "50%";
        spotlightRef.current.style.top = "50%";
      }
      if (glareRef.current) {
        glareRef.current.style.transition = "none";
        glareRef.current.style.opacity = "1";
        glareRef.current.style.backgroundPosition = "50% 50%";
      }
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

    const spotlightBackground = `radial-gradient(${safeSpotRadius}px circle at 50% 50%, ${spotlightColor}, transparent 70%)`;
    const glareImage =
      "linear-gradient(115deg, transparent 32%, color-mix(in srgb, var(--foreground) 12%, transparent) 50%, transparent 68%)";

    return (
      <Card
        ref={ref}
        padding={padding}
        className={cn(
          "group isolate overflow-hidden transition-[border-color] duration-base ease-standard",
          "hover:border-line-strong focus-within:border-line-strong",
          "motion-reduce:transition-none",
          className
        )}
        style={{ perspective: `${safePerspective}px`, ...style }}
        onPointerEnter={handlePointerEnter}
        onPointerMove={handlePointerMove}
        onPointerLeave={handlePointerLeave}
        onPointerCancel={handlePointerCancel}
        {...props}
      >
        {showSpotlight ? (
          <span
            ref={spotlightRef}
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 z-0 rounded-[inherit]"
            style={{
              background: spotlightBackground,
              opacity: 0,
              transition: "none",
            }}
          />
        ) : null}

        {showGlare ? (
          <span
            ref={glareRef}
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 z-0 rounded-[inherit]"
            style={{
              backgroundImage: glareImage,
              backgroundSize: "200% 200%",
              opacity: 0,
              transition: "none",
            }}
          />
        ) : null}

        <div
          ref={surfaceRef}
          className="relative z-10 will-change-transform"
          style={{
            transformStyle: "preserve-3d",
            transform: "rotateX(0deg) rotateY(0deg) scale(1)",
            transition: "none",
          }}
        >
          {children}
        </div>
      </Card>
    );
  }
);

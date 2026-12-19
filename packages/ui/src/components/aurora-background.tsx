"use client";

import * as React from "react";

import {
  BACKGROUND_EDGE_MASK,
  BACKGROUND_SAFE_SCRIM,
  clamp,
  matchesFinePointer,
  watchFinePointer,
} from "../lib/background-runtime";
import { cn } from "../lib/cn";
import { usePrefersReducedMotion } from "../lib/motion";

/**
 * AuroraBackground — slow blurred light drifting behind content.
 *
 * Four large radial blobs travel on independent sine paths with a fine film
 * grain over the top. Colours are applied as CSS colours, so `var(--token)`
 * and `light-dark()` values follow the active theme without a re-render or a
 * canvas repaint. On fine pointers the blobs shift with a smoothed, subtle
 * parallax; on coarse pointers the field stays calm.
 *
 * The decorative layer is `aria-hidden` and `pointer-events-none`, and the
 * optional `children` sit in a `relative z-10` layer. Respects
 * `prefers-reduced-motion` and `disableAnimation` by painting one static
 * frame.
 */

export interface AuroraBackgroundProps
  extends Omit<React.HTMLAttributes<HTMLDivElement>, "children"> {
  /**
   * Blob colours (1–4 entries). Accepts CSS colours, `var(--token)` or
   * `light-dark()`. Defaults to a theme-aware blue and teal pair.
   */
  colors?: string[];
  /** Motion speed multiplier, clamped to 0–3. Defaults to 1. */
  speed?: number;
  /** Blur radius in CSS pixels, clamped to 0–140. Defaults to 64. */
  blur?: number;
  /** Film grain opacity, clamped to 0–1. Defaults to 0.35. */
  grain?: number;
  /** Blend mode applied to the blobs. Defaults to `"normal"`. */
  blendMode?: React.CSSProperties["mixBlendMode"];
  /** Freeze the blobs on one static frame. */
  disableAnimation?: boolean;
  /**
   * Wash the center with a soft radial scrim so copy stays readable.
   * Defaults to true.
   */
  contentSafe?: boolean;
  /** Optional content rendered above the field in a z-10 layer. */
  children?: React.ReactNode;
  /** Additional classes merged onto the root container. */
  className?: string;
}

const DEFAULT_COLORS = [
  "light-dark(#2563eb, #60a5fa)",
  "light-dark(#0d9488, #2dd4bf)",
];

const BLOBS = [
  {
    size: 78,
    left: 30,
    top: 36,
    ax: 0.14,
    ay: 0.11,
    fx: 0.21,
    fy: 0.17,
    phase: 0.2,
    depth: 1,
    opacity: 0.6,
  },
  {
    size: 66,
    left: 72,
    top: 32,
    ax: 0.12,
    ay: 0.14,
    fx: 0.16,
    fy: 0.23,
    phase: 2.3,
    depth: 0.7,
    opacity: 0.52,
  },
  {
    size: 62,
    left: 58,
    top: 74,
    ax: 0.16,
    ay: 0.09,
    fx: 0.14,
    fy: 0.19,
    phase: 4.1,
    depth: 0.55,
    opacity: 0.44,
  },
  {
    size: 52,
    left: 24,
    top: 78,
    ax: 0.11,
    ay: 0.1,
    fx: 0.19,
    fy: 0.15,
    phase: 5.4,
    depth: 0.4,
    opacity: 0.36,
  },
] as const;

const GRAIN_TEXTURE =
  "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='160' height='160'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='2' stitchTiles='stitch'/%3E%3CfeColorMatrix type='saturate' values='0'/%3E%3C/filter%3E%3Crect width='160' height='160' filter='url(%23n)'/%3E%3C/svg%3E\")";

export const AuroraBackground = React.forwardRef<
  HTMLDivElement,
  AuroraBackgroundProps
>(function AuroraBackground(
  {
    colors,
    speed = 1,
    blur = 64,
    grain = 0.35,
    blendMode = "normal",
    disableAnimation = false,
    contentSafe = true,
    className,
    children,
    ...props
  },
  ref,
) {
  const reducedMotion = usePrefersReducedMotion();
  const rootRef = React.useRef<HTMLDivElement | null>(null);
  const blobRefs = React.useRef<Array<HTMLSpanElement | null>>([]);

  const setRef = React.useCallback(
    (node: HTMLDivElement | null) => {
      rootRef.current = node;
      if (typeof ref === "function") {
        ref(node);
      } else if (ref) {
        ref.current = node;
      }
    },
    [ref],
  );

  const safeSpeed = clamp(speed, 0, 3);
  const safeBlur = clamp(blur, 0, 140);
  const safeGrain = clamp(grain, 0, 1);
  const palette =
    colors && colors.length > 0 ? colors.slice(0, 4) : DEFAULT_COLORS;
  const animate = !reducedMotion && !disableAnimation && safeSpeed > 0;

  React.useEffect(() => {
    const rootNode = rootRef.current;
    if (!rootNode) return;
    const root: HTMLDivElement = rootNode;

    const pointerTarget: HTMLElement = root.parentElement ?? root;

    let width = 1;
    let height = 1;
    let time = 0;
    let frame = 0;
    let running = false;
    let lastFrame = 0;
    let visible = true;
    let interactive = matchesFinePointer();

    let pointerX = 0;
    let pointerY = 0;
    let targetPointerX = 0;
    let targetPointerY = 0;

    function paint() {
      const t = time;

      for (let index = 0; index < BLOBS.length; index += 1) {
        const blob = BLOBS[index];
        const node = blobRefs.current[index];
        if (!node) continue;

        const x =
          Math.sin(t * blob.fx + blob.phase) * blob.ax * width +
          pointerX * blob.depth * 22;
        const y =
          Math.cos(t * blob.fy + blob.phase * 1.7) * blob.ay * height +
          pointerY * blob.depth * 18;

        node.style.transform = `translate(-50%, -50%) translate3d(${x.toFixed(2)}px, ${y.toFixed(2)}px, 0)`;
      }
    }

    function tick(now: number) {
      if (!running) return;

      if (document.hidden) {
        stop();
        return;
      }

      const dt = now - lastFrame;
      lastFrame = now;
      time += (Math.min(48, Math.max(0, dt)) / 1000) * safeSpeed;

      pointerX += (targetPointerX - pointerX) * 0.075;
      pointerY += (targetPointerY - pointerY) * 0.075;

      paint();
      frame = requestAnimationFrame(tick);
    }

    function start() {
      if (running || !animate || !visible || document.hidden) return;
      running = true;
      lastFrame = performance.now();
      frame = requestAnimationFrame(tick);
    }

    function stop() {
      running = false;
      if (frame) cancelAnimationFrame(frame);
      frame = 0;
    }

    function resize() {
      // clientWidth/clientHeight are layout sizes unaffected by ancestor
      // transforms (such as the preview dialog's opening scale), so the
      // backing store stays sharp once the transform settles.
      const rect = root.getBoundingClientRect();
      width = Math.max(1, root.clientWidth || rect.width);
      height = Math.max(1, root.clientHeight || rect.height);
      paint();
    }

    function onPointerMove(event: PointerEvent) {
      if (!interactive || event.pointerType === "touch") return;

      const rect = root.getBoundingClientRect();
      const nx = ((event.clientX - rect.left) / Math.max(1, rect.width)) * 2 - 1;
      const ny = ((event.clientY - rect.top) / Math.max(1, rect.height)) * 2 - 1;
      targetPointerX = clamp(nx, -1, 1);
      targetPointerY = clamp(ny, -1, 1);
    }

    function onPointerLeave() {
      targetPointerX = 0;
      targetPointerY = 0;
    }

    function onVisibilityChange() {
      if (document.hidden) {
        stop();
      } else {
        start();
      }
    }

    function syncInteractivity() {
      interactive = matchesFinePointer() && animate;
    }

    const resizeObserver =
      typeof ResizeObserver === "undefined"
        ? null
        : new ResizeObserver(resize);
    resizeObserver?.observe(root);

    const intersectionObserver =
      typeof IntersectionObserver === "undefined"
        ? null
        : new IntersectionObserver(
            (entries) => {
              const entry = entries[0];
              visible = entry ? entry.isIntersecting : true;
              if (!visible) {
                stop();
              } else {
                start();
              }
            },
            { rootMargin: "120px 0px" },
          );
    intersectionObserver?.observe(root);

    const stopWatchingPointer = watchFinePointer(syncInteractivity);

    pointerTarget.addEventListener("pointermove", onPointerMove, {
      passive: true,
    });
    pointerTarget.addEventListener("pointerleave", onPointerLeave);
    pointerTarget.addEventListener("pointercancel", onPointerLeave);
    document.addEventListener("visibilitychange", onVisibilityChange);

    resize();
    syncInteractivity();
    if (animate) {
      start();
    } else {
      time = 0;
      pointerX = 0;
      pointerY = 0;
      targetPointerX = 0;
      targetPointerY = 0;
      paint();
    }

    return () => {
      stop();
      resizeObserver?.disconnect();
      intersectionObserver?.disconnect();
      stopWatchingPointer();
      pointerTarget.removeEventListener("pointermove", onPointerMove);
      pointerTarget.removeEventListener("pointerleave", onPointerLeave);
      pointerTarget.removeEventListener("pointercancel", onPointerLeave);
      document.removeEventListener("visibilitychange", onVisibilityChange);
    };
  }, [animate, safeSpeed]);

  return (
    <div
      ref={setRef}
      className={cn("relative isolate overflow-hidden", className)}
      {...props}
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 overflow-hidden"
        style={{
          maskImage: BACKGROUND_EDGE_MASK,
          WebkitMaskImage: BACKGROUND_EDGE_MASK,
        }}
      >
        {BLOBS.map((blob, index) => (
          <span
            key={index}
            ref={(node) => {
              blobRefs.current[index] = node;
            }}
            className="absolute rounded-full"
            style={{
              left: `${blob.left}%`,
              top: `${blob.top}%`,
              width: `${blob.size}%`,
              aspectRatio: "1 / 1",
              transform: "translate(-50%, -50%)",
              willChange: animate ? "transform" : undefined,
            }}
          >
            {/* The filter stays on a stationary child while the wrapper
                carries the transform, so browsers can cache the blurred
                surface and only move it on the compositor. */}
            <span
              className="absolute inset-0"
              style={{
                borderRadius: "inherit",
                color: palette[index % palette.length],
                opacity: blob.opacity,
                background:
                  "radial-gradient(circle at 50% 50%, currentColor 0%, transparent 68%)",
                filter: `blur(${safeBlur}px)`,
                mixBlendMode: blendMode,
              }}
            />
          </span>
        ))}

        <div
          className="absolute inset-0"
          style={{
            backgroundImage: GRAIN_TEXTURE,
            backgroundSize: "160px 160px",
            opacity: safeGrain * 0.5,
            mixBlendMode: "soft-light",
          }}
        />
      </div>

      {contentSafe && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{ background: BACKGROUND_SAFE_SCRIM }}
        />
      )}

      {children != null ? <div className="relative z-10">{children}</div> : null}
    </div>
  );
});

"use client";

import * as React from "react";

import {
  createColorReader,
  detectDarkTheme,
  resolveThemeColor,
  type ColorReader,
  type LinearRgb,
} from "../lib/background-theme";
import {
  BACKGROUND_EDGE_MASK,
  BACKGROUND_SAFE_SCRIM,
  clamp,
  matchesFinePointer,
  watchFinePointer,
  watchTheme,
} from "../lib/background-runtime";
import { cn } from "../lib/cn";
import { usePrefersReducedMotion } from "../lib/motion";
import {
  createFullscreenRenderer,
  watchWebGLContext,
  type FullscreenRenderer,
} from "./background-webgl";

/**
 * MetaballsBackground — flat ink-like spheres drifting on independent paths.
 *
 * Six to ten liquid bodies move through smooth seeded trajectories while the
 * shader sums their distance fields and cuts a soft threshold, so nearby
 * bodies merge and separate cleanly. A fine pointer becomes an extra
 * attractor ball with an optional highlight colour. The look stays flat and
 * graphic rather than glossy or liquid-metal.
 *
 * When WebGL is unavailable or reduced motion is requested, a static CSS
 * composition of flat ink shapes renders instead. The WebGL loop pauses
 * off-screen and when the tab is hidden, caps DPR at 2 and updates theme
 * colours without remounting.
 */

export interface MetaballsBackgroundProps
  extends Omit<React.HTMLAttributes<HTMLDivElement>, "children"> {
  /**
   * Number of drifting bodies, clamped to 6–10 and rounded. Defaults to 8.
   */
  count?: number;
  /**
   * Up to three CSS colours: `[background, ink, pointerHighlight?]`. Missing
   * entries fall back to the theme tokens. Defaults to `--background` and
   * `--foreground`.
   */
  colors?: string[];
  /** Drift speed multiplier, clamped to 0–3. Defaults to 0.55. */
  speed?: number;
  /** Merge threshold, clamped to 0.35–1.8. Higher values grow the ink. Defaults to 0.85. */
  threshold?: number;
  /** Edge softness around the threshold, clamped to 0.02–0.5. Defaults to 0.16. */
  smoothness?: number;
  /**
   * Turn a fine pointer into an extra attractor ball with an optional
   * highlight tint. Coarse pointers are always ignored. Defaults to true.
   */
  enableMouseInteraction?: boolean;
  /** Freeze the bodies on one static frame. */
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

const DEFAULT_COLORS = ["var(--background, #ffffff)", "var(--foreground, #0a0a0b)"];

const MAX_BALLS = 10;

const BALL_PATHS = [
  { fx: 0.37, fy: 0.29, phase: 0.2, radius: 0.155 },
  { fx: 0.31, fy: 0.43, phase: 1.4, radius: 0.14 },
  { fx: 0.47, fy: 0.33, phase: 2.6, radius: 0.165 },
  { fx: 0.27, fy: 0.39, phase: 3.7, radius: 0.135 },
  { fx: 0.41, fy: 0.26, phase: 4.9, radius: 0.15 },
  { fx: 0.35, fy: 0.48, phase: 5.8, radius: 0.145 },
  { fx: 0.52, fy: 0.37, phase: 0.9, radius: 0.13 },
  { fx: 0.29, fy: 0.31, phase: 2.1, radius: 0.16 },
  { fx: 0.44, fy: 0.45, phase: 3.3, radius: 0.14 },
  { fx: 0.33, fy: 0.25, phase: 4.4, radius: 0.15 },
] as const;

const FALLBACK_BLOBS = [
  { x: 26, y: 38, rx: 16, ry: 22 },
  { x: 41, y: 31, rx: 14, ry: 18 },
  { x: 58, y: 44, rx: 18, ry: 20 },
  { x: 72, y: 34, rx: 13, ry: 17 },
  { x: 35, y: 62, rx: 15, ry: 18 },
  { x: 52, y: 66, rx: 17, ry: 19 },
  { x: 68, y: 58, rx: 14, ry: 20 },
  { x: 82, y: 54, rx: 12, ry: 16 },
] as const;

const FRAGMENT_BODY = /* glsl */ `
uniform vec2 uResolution;
uniform vec3 uColorBackground;
uniform vec3 uColorInk;
uniform vec3 uColorHighlight;
uniform float uThreshold;
uniform float uSmoothness;
uniform vec2 uMouse;
uniform float uMouseActive;
uniform float uBallCount;
uniform vec2 uBalls[10];
uniform float uRadii[10];

vec3 linearToSrgb(vec3 c) {
  vec3 clamped = clamp(c, 0.0, 1.0);
  vec3 low = clamped * 12.92;
  vec3 high = 1.055 * pow(clamped, vec3(1.0 / 2.4)) - 0.055;
  return mix(low, high, step(vec3(0.0031308), clamped));
}

float fieldAt(vec2 p, vec2 center, float radius) {
  vec2 d = p - center;
  return (radius * radius) / max(dot(d, d), 0.00055);
}

vec4 render(vec2 fragCoord) {
  vec2 resolution = max(uResolution, vec2(1.0));
  vec2 uv = fragCoord / resolution;
  float aspect = resolution.x / resolution.y;
  vec2 p = vec2(uv.x * aspect, uv.y);

  float field = 0.0;
  for (int i = 0; i < 10; i++) {
    if (float(i) < uBallCount) {
      vec2 ball = vec2(uBalls[i].x * aspect, uBalls[i].y);
      field += fieldAt(p, ball, uRadii[i]);
    }
  }

  vec2 mousePoint = vec2(uMouse.x * aspect, uMouse.y);
  float pointerField = fieldAt(p, mousePoint, 0.155) * uMouseActive;
  float combined = field + pointerField;

  float low = max(uThreshold - uSmoothness, 0.001);
  float high = uThreshold + uSmoothness;
  float ink = smoothstep(low, high, combined);
  float pointerInk = smoothstep(low, high, pointerField) * uMouseActive;

  vec3 inkColor = mix(uColorInk, uColorHighlight, pointerInk * 0.85);
  vec3 color = mix(uColorBackground, inkColor, ink);
  return vec4(linearToSrgb(color), 1.0);
}
`;

const UNIFORM_NAMES = [
  "uResolution",
  "uColorBackground",
  "uColorInk",
  "uColorHighlight",
  "uThreshold",
  "uSmoothness",
  "uMouse",
  "uMouseActive",
  "uBallCount",
  "uBalls[0]",
  "uRadii[0]",
] as const;

function normaliseColors(colors: string[] | undefined): [string, string, string] {
  const source = (colors ?? DEFAULT_COLORS)
    .map((value) => (typeof value === "string" ? value.trim() : ""))
    .filter(Boolean)
    .slice(0, 3);
  const result = [
    source[0] || DEFAULT_COLORS[0],
    source[1] || DEFAULT_COLORS[1],
    source[2] || source[1] || DEFAULT_COLORS[1],
  ];
  return [result[0], result[1], result[2]];
}

function fallbackStyle(
  colors: [string, string, string]
): React.CSSProperties {
  const [background, ink] = colors;
  const layers = FALLBACK_BLOBS.map(
    (blob) =>
      `radial-gradient(ellipse ${blob.rx}% ${blob.ry}% at ${blob.x}% ${blob.y}%, ${ink} 0 58%, transparent 62%)`
  );

  return {
    backgroundColor: background,
    backgroundImage: layers.join(", "),
    maskImage: BACKGROUND_EDGE_MASK,
    WebkitMaskImage: BACKGROUND_EDGE_MASK,
  };
}

interface ResolvedInkColors {
  background: LinearRgb;
  ink: LinearRgb;
  highlight: LinearRgb;
}

function resolveColors(
  root: HTMLElement,
  reader: ColorReader,
  colors: [string, string, string]
): ResolvedInkColors {
  const isDark = detectDarkTheme(root, reader, colors[0]);
  const backgroundFallback = isDark ? "#0a0a0b" : "#ffffff";
  const inkFallback = isDark ? "#f7f7f8" : "#0a0a0b";
  const highlightFallback = inkFallback;

  return {
    background: resolveThemeColor(reader, colors[0], backgroundFallback).linear,
    ink: resolveThemeColor(reader, colors[1], inkFallback).linear,
    highlight: resolveThemeColor(reader, colors[2], highlightFallback).linear,
  };
}

export const MetaballsBackground = React.forwardRef<
  HTMLDivElement,
  MetaballsBackgroundProps
>(function MetaballsBackground(
  {
    count = 8,
    colors,
    speed = 0.55,
    threshold = 0.85,
    smoothness = 0.16,
    enableMouseInteraction = true,
    disableAnimation = false,
    contentSafe = true,
    className,
    children,
    ...props
  },
  ref
) {
  const reducedMotion = usePrefersReducedMotion();
  const rootRef = React.useRef<HTMLDivElement | null>(null);
  const canvasRef = React.useRef<HTMLCanvasElement | null>(null);
  const fallbackRef = React.useRef<HTMLDivElement | null>(null);

  const setRef = React.useCallback(
    (node: HTMLDivElement | null) => {
      rootRef.current = node;
      if (typeof ref === "function") ref(node);
      else if (ref) {
        (ref as React.MutableRefObject<HTMLDivElement | null>).current = node;
      }
    },
    [ref]
  );

  const safeCount = Math.round(clamp(count, 6, 10));
  const safeSpeed = clamp(speed, 0, 3);
  const safeThreshold = clamp(threshold, 0.35, 1.8);
  const safeSmoothness = clamp(smoothness, 0.02, 0.5);
  const paletteKey = (colors ?? DEFAULT_COLORS)
    .map((value) => (typeof value === "string" ? value.trim() : ""))
    .filter(Boolean)
    .slice(0, 3)
    .join("\u0000");
  const palette = normaliseColors(colors);
  const animateRule = !reducedMotion && !disableAnimation && safeSpeed > 0;
  const fallbackCss = fallbackStyle(palette);

  React.useEffect(() => {
    if (!animateRule) return;

    const root = rootRef.current;
    const canvas = canvasRef.current;
    if (!root || !canvas) return;

    const fallback = fallbackRef.current;
    const pointerTarget: HTMLElement = root.parentElement ?? root;
    const reader = createColorReader(root);
    let resolved = resolveColors(root, reader, palette);

    let renderer: FullscreenRenderer | null = null;
    let raf = 0;
    let running = false;
    let visible = true;
    let disposed = false;
    let elapsed = 0;
    let lastTimestamp = 0;
    let finePointer = matchesFinePointer();
    let pointerActive = false;
    let mouseActive = 0;
    let mouseX = -10;
    let mouseY = -10;
    let targetX = 0;
    let targetY = 0;

    const ballPositions = new Float32Array(MAX_BALLS * 2);
    const ballRadii = new Float32Array(MAX_BALLS);

    const setWebglActive = (active: boolean) => {
      if (fallback) fallback.style.visibility = active ? "hidden" : "visible";
      canvas.style.visibility = active ? "visible" : "hidden";
    };

    const updateBalls = () => {
      const t = elapsed;
      for (let index = 0; index < safeCount; index += 1) {
        const path = BALL_PATHS[index];
        const x =
          0.5 +
          Math.sin(t * path.fx + path.phase) * 0.28 +
          Math.cos(t * path.fy * 0.63 + path.phase * 1.7) * 0.09;
        const y =
          0.5 +
          Math.cos(t * path.fy + path.phase * 1.3) * 0.26 +
          Math.sin(t * path.fx * 0.71 + path.phase * 0.6) * 0.08;

        ballPositions[index * 2] = clamp(x, 0.08, 0.92);
        ballPositions[index * 2 + 1] = clamp(y, 0.1, 0.9);
        ballRadii[index] =
          path.radius * (1 + 0.12 * Math.sin(t * 0.47 + path.phase * 2.1));
      }

      for (let index = safeCount; index < MAX_BALLS; index += 1) {
        ballPositions[index * 2] = 0.5;
        ballPositions[index * 2 + 1] = 0.5;
        ballRadii[index] = 0;
      }
    };

    const uploadFrame = () => {
      if (!renderer) return;
      updateBalls();
      renderer.setUniform3f(
        "uColorBackground",
        resolved.background[0],
        resolved.background[1],
        resolved.background[2]
      );
      renderer.setUniform3f("uColorInk", resolved.ink[0], resolved.ink[1], resolved.ink[2]);
      renderer.setUniform3f(
        "uColorHighlight",
        resolved.highlight[0],
        resolved.highlight[1],
        resolved.highlight[2]
      );
      renderer.setUniform1f("uThreshold", safeThreshold);
      renderer.setUniform1f("uSmoothness", safeSmoothness);
      renderer.setUniform2f("uMouse", mouseX, mouseY);
      renderer.setUniform1f("uMouseActive", mouseActive * 0.92);
      renderer.setUniform1f("uBallCount", safeCount);
      renderer.setUniform2fv("uBalls[0]", ballPositions);
      renderer.setUniform1fv("uRadii[0]", ballRadii);
      renderer.draw();
    };

    const canRun = () =>
      Boolean(renderer) && animateRule && visible && !document.hidden;

    const stopLoop = () => {
      running = false;
      if (raf) cancelAnimationFrame(raf);
      raf = 0;
    };

    const tick = (now: number) => {
      if (!running) return;
      if (!canRun()) {
        stopLoop();
        return;
      }

      if (lastTimestamp === 0) lastTimestamp = now;
      const delta = Math.min(Math.max((now - lastTimestamp) / 1000, 0), 0.05);
      lastTimestamp = now;
      elapsed += delta * safeSpeed;

      const aimX = pointerActive ? targetX : -10;
      const aimY = pointerActive ? targetY : -10;
      const ease = 1 - Math.exp(-9 * delta);
      mouseX += (aimX - mouseX) * ease;
      mouseY += (aimY - mouseY) * ease;
      mouseActive += ((pointerActive ? 1 : 0) - mouseActive) * ease;
      if (!pointerActive && mouseActive < 0.002) mouseActive = 0;

      uploadFrame();
      raf = requestAnimationFrame(tick);
    };

    const startLoop = () => {
      if (running || !canRun()) return;
      running = true;
      lastTimestamp = 0;
      raf = requestAnimationFrame(tick);
    };

    const resizeRenderer = () => {
      if (!renderer) return;
      const rect = root.getBoundingClientRect();
      const width = Math.max(1, root.clientWidth || rect.width);
      const height = Math.max(1, root.clientHeight || rect.height);
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      renderer.resize(width, height, dpr, 1);
    };

    const handleResize = () => {
      if (!renderer) return;
      resizeRenderer();
      uploadFrame();
      if (animateRule) startLoop();
    };

    const handleThemeChange = () => {
      if (disposed) return;
      resolved = resolveColors(root, reader, palette);
      uploadFrame();
    };

    const interactive = () =>
      enableMouseInteraction && animateRule && finePointer;

    const syncPointerMode = () => {
      finePointer = matchesFinePointer();
      if (!interactive()) {
        pointerActive = false;
      }
    };

    const onPointerMove = (event: PointerEvent) => {
      if (!enableMouseInteraction || !interactive()) return;
      if (event.pointerType === "touch") return;

      const rect = root.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;

      const nextX = (event.clientX - rect.left) / rect.width;
      const nextY = 1 - (event.clientY - rect.top) / rect.height;
      if (!pointerActive) {
        mouseX = nextX;
        mouseY = nextY;
      }
      targetX = nextX;
      targetY = nextY;
      pointerActive = true;
      if (!running) startLoop();
    };

    const onPointerLeave = () => {
      pointerActive = false;
    };

    const onVisibilityChange = () => {
      if (document.hidden) stopLoop();
      else if (animateRule) startLoop();
    };

    const initRenderer = () => {
      if (disposed) return;
      renderer?.dispose();
      renderer = null;
      stopLoop();

      const created = createFullscreenRenderer(canvas, {
        fragmentBody: FRAGMENT_BODY,
        uniformNames: UNIFORM_NAMES,
      });
      if (!created) {
        setWebglActive(false);
        return;
      }

      renderer = created;
      resizeRenderer();
      uploadFrame();
      setWebglActive(true);
      if (animateRule) startLoop();
    };

    const stopContextWatch = watchWebGLContext(canvas, {
      onLost: () => {
        stopLoop();
        if (renderer) {
          renderer.dispose();
          renderer = null;
        }
        setWebglActive(false);
      },
      onRestored: initRenderer,
    });

    const stopThemeWatch = watchTheme(root, handleThemeChange);
    const stopPointerWatch = watchFinePointer(syncPointerMode);

    const resizeObserver =
      typeof ResizeObserver === "undefined"
        ? null
        : new ResizeObserver(handleResize);
    resizeObserver?.observe(root);

    const intersectionObserver =
      typeof IntersectionObserver === "undefined"
        ? null
        : new IntersectionObserver(
            (entries) => {
              const entry = entries[entries.length - 1];
              visible = entry ? entry.isIntersecting : true;
              if (!visible) stopLoop();
              else if (animateRule) startLoop();
            },
            { rootMargin: "120px 0px" }
          );
    intersectionObserver?.observe(root);

    const onWindowResize = () => handleResize();

    window.addEventListener("resize", onWindowResize);
    document.addEventListener("visibilitychange", onVisibilityChange);
    if (enableMouseInteraction) {
      pointerTarget.addEventListener("pointermove", onPointerMove, {
        passive: true,
      });
      pointerTarget.addEventListener("pointerleave", onPointerLeave);
      pointerTarget.addEventListener("pointercancel", onPointerLeave);
    }

    initRenderer();

    return () => {
      disposed = true;
      stopLoop();
      stopContextWatch();
      stopThemeWatch();
      stopPointerWatch();
      resizeObserver?.disconnect();
      intersectionObserver?.disconnect();
      window.removeEventListener("resize", onWindowResize);
      document.removeEventListener("visibilitychange", onVisibilityChange);
      if (enableMouseInteraction) {
        pointerTarget.removeEventListener("pointermove", onPointerMove);
        pointerTarget.removeEventListener("pointerleave", onPointerLeave);
        pointerTarget.removeEventListener("pointercancel", onPointerLeave);
      }
      renderer?.dispose();
      renderer = null;
      reader.dispose();
    };
  }, [
    animateRule,
    contentSafe,
    enableMouseInteraction,
    paletteKey,
    safeCount,
    safeSmoothness,
    safeSpeed,
    safeThreshold,
  ]);

  return (
    <div
      ref={setRef}
      className={cn("relative isolate overflow-hidden", className)}
      {...props}
    >
      <div
        ref={fallbackRef}
        aria-hidden="true"
        data-metaballs-fallback=""
        className="pointer-events-none absolute inset-0 h-full w-full"
        style={fallbackCss}
      />
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 h-full w-full"
        style={{ visibility: "hidden" }}
      />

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

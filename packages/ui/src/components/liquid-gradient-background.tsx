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
 * LiquidGradientBackground — a slow domain-warped colour field built on raw
 * WebGL2 (with a WebGL1 fallback).
 *
 * Three restrained colours flow through stacked noise warps while a fine
 * pointer bends the field softly and adds a quiet tint. When WebGL is
 * unavailable, or when reduced motion is requested, a static CSS composition
 * of the same palette renders instead. The canvas pauses off-screen and when
 * the tab is hidden, caps DPR at 2 and updates theme colours without
 * remounting.
 */

export interface LiquidGradientBackgroundProps
  extends Omit<React.HTMLAttributes<HTMLDivElement>, "children"> {
  /**
   * Two or three CSS colours for the field — tokens, `var(...)`,
   * `light-dark()`, hex or any browser-supported colour. Extra entries are
   * ignored. Defaults to three neutral token-derived steps.
   */
  colors?: string[];
  /** Flow speed multiplier, clamped to 0–3. Defaults to 0.45. */
  speed?: number;
  /** Spatial scale multiplier, clamped to 0.4–2.4. Defaults to 1. */
  scale?: number;
  /** Film grain strength, clamped to 0–0.5. Defaults to 0.07. */
  grain?: number;
  /** Domain-warp distortion, clamped to 0–1.5. Defaults to 0.55. */
  distortion?: number;
  /**
   * Let a fine pointer bend the liquid locally with eased falloff. Coarse
   * pointers are always ignored. Defaults to true.
   */
  enableMouseInteraction?: boolean;
  /** Hold the field on one static frame. */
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
  "var(--background, #ffffff)",
  "color-mix(in srgb, var(--foreground) 14%, var(--background, #ffffff))",
  "color-mix(in srgb, var(--foreground) 38%, var(--background, #ffffff))",
];

const FRAGMENT_BODY = /* glsl */ `
uniform vec2 uResolution;
uniform float uTime;
uniform vec3 uColorA;
uniform vec3 uColorB;
uniform vec3 uColorC;
uniform float uScale;
uniform float uGrain;
uniform float uDistortion;
uniform vec2 uMouse;
uniform float uMouseActive;
uniform float uContentSafe;

float hash21(vec2 p) {
  vec3 p3 = fract(vec3(p.xyx) * 0.1031);
  p3 += dot(p3, p3.yzx + 33.33);
  return fract((p3.x + p3.y) * p3.z);
}

float valueNoise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);

  float a = hash21(i);
  float b = hash21(i + vec2(1.0, 0.0));
  float c = hash21(i + vec2(0.0, 1.0));
  float d = hash21(i + vec2(1.0, 1.0));

  return mix(mix(a, b, u.x), mix(c, d, u.x), u.y);
}

float fbm(vec2 p) {
  float value = 0.0;
  float amplitude = 0.5;
  mat2 rotation = mat2(0.80, -0.60, 0.60, 0.80);

  for (int i = 0; i < 4; i++) {
    value += amplitude * valueNoise(p);
    p = rotation * p * 2.02 + vec2(13.1, 7.7);
    amplitude *= 0.5;
  }

  return value / 0.9375;
}

vec3 linearToSrgb(vec3 c) {
  vec3 clamped = clamp(c, 0.0, 1.0);
  vec3 low = clamped * 12.92;
  vec3 high = 1.055 * pow(clamped, vec3(1.0 / 2.4)) - 0.055;
  return mix(low, high, step(vec3(0.0031308), clamped));
}

vec4 render(vec2 fragCoord) {
  vec2 resolution = max(uResolution, vec2(1.0));
  vec2 uv = fragCoord / resolution;
  float aspect = resolution.x / resolution.y;
  vec2 p = (uv - 0.5) * vec2(aspect, 1.0) * max(uScale, 0.1);

  vec2 mousePoint = (uMouse - 0.5) * vec2(aspect, 1.0) * max(uScale, 0.1);
  vec2 toMouse = p - mousePoint;
  float mouseDistance = length(toMouse);
  vec2 mouseDir = toMouse / max(mouseDistance, 0.0001);
  float pointer = uMouseActive *
    (1.0 - smoothstep(0.02, 0.95, mouseDistance));

  // A gentle lens and cross-flow displacement under the pointer.
  p += mouseDir * pointer * 0.12 * sin(mouseDistance * 7.0 - uTime * 0.9);
  p += vec2(-mouseDir.y, mouseDir.x) * pointer * 0.06;

  float flowTime = uTime;
  vec2 flow = vec2(flowTime * 0.052, -flowTime * 0.041);
  float warp = max(uDistortion, 0.0);

  // Two stacked domain warps give the field a slow, folded-liquid quality.
  vec2 q = vec2(
    fbm(p * 1.22 + flow + vec2(1.7, 9.2)),
    fbm(p * 1.22 - flow + vec2(8.3, 2.8))
  );
  vec2 r = vec2(
    fbm(p * 1.38 + warp * 2.1 * q + vec2(2.4, 5.6) + flow * 0.35),
    fbm(p * 1.38 + warp * 2.1 * q + vec2(7.1, 1.4) - flow * 0.28)
  );
  float field = fbm(p + warp * 1.55 * r + flow * 0.18);
  float fold = smoothstep(0.14, 0.86, field + 0.22 * (r.x - 0.5));

  vec3 color = mix(uColorA, uColorB, smoothstep(0.05, 0.68, fold));
  color = mix(color, uColorC, smoothstep(0.46, 0.94, field * 0.75 + r.y * 0.25));

  // Keep the center calm for overlaid copy without flattening the edges.
  vec2 center = (uv - 0.5) / vec2(0.62, 0.5);
  float quiet = (1.0 - smoothstep(0.2, 1.05, length(center))) *
    clamp(uContentSafe, 0.0, 1.0);
  vec3 calm = mix(color, mix(uColorA, uColorB, 0.32), quiet * 0.28);
  color = mix(calm, uColorC, pointer * 0.14);

  vec3 srgb = linearToSrgb(color);
  float grainSeed = floor(uTime * 12.0);
  float grain = (hash21(fragCoord + vec2(grainSeed, grainSeed * 1.7)) - 0.5) *
    clamp(uGrain, 0.0, 0.5);
  srgb += grain;

  return vec4(clamp(srgb, 0.0, 1.0), 1.0);
}
`;

const UNIFORM_NAMES = [
  "uResolution",
  "uTime",
  "uColorA",
  "uColorB",
  "uColorC",
  "uScale",
  "uGrain",
  "uDistortion",
  "uMouse",
  "uMouseActive",
  "uContentSafe",
] as const;

const OFFSCREEN_MOUSE = -10;

function normaliseColors(colors: string[] | undefined): [string, string, string] {
  const source = (colors ?? DEFAULT_COLORS)
    .map((value) => (typeof value === "string" ? value.trim() : ""))
    .filter(Boolean)
    .slice(0, 3);

  if (source.length === 0) {
    return [DEFAULT_COLORS[0], DEFAULT_COLORS[1], DEFAULT_COLORS[2]];
  }

  const padded = [...source];
  while (padded.length < 3) {
    padded.push(padded[padded.length - 1]);
  }

  return [padded[0], padded[1], padded[2]];
}

function fallbackStyle(
  colors: [string, string, string],
  grain: number
): React.CSSProperties {
  const [a, b, c] = colors;
  const grainOpacity = Math.round(clamp(grain, 0, 0.5) * 80);
  const layers = [
    `radial-gradient(ellipse 86% 78% at 25% 33%, color-mix(in srgb, ${b} 86%, transparent) 0%, transparent 64%)`,
    `radial-gradient(ellipse 74% 84% at 75% 65%, color-mix(in srgb, ${c} 52%, transparent) 0%, transparent 68%)`,
    `radial-gradient(ellipse 58% 54% at 58% 27%, color-mix(in srgb, ${c} 26%, transparent) 0%, transparent 72%)`,
  ];

  if (grainOpacity > 0) {
    layers.push(
      `repeating-conic-gradient(color-mix(in srgb, ${c} ${Math.min(100, grainOpacity)}%, transparent) 0% 25%, transparent 0% 50%)`
    );
  }

  return {
    backgroundColor: a,
    backgroundImage: layers.join(", "),
    backgroundSize:
      grainOpacity > 0 ? "auto, auto, auto, 3px 3px" : "auto, auto, auto",
    maskImage: BACKGROUND_EDGE_MASK,
    WebkitMaskImage: BACKGROUND_EDGE_MASK,
  };
}

interface ResolvedLiquidColors {
  a: LinearRgb;
  b: LinearRgb;
  c: LinearRgb;
}

function resolveColors(
  root: HTMLElement,
  reader: ColorReader,
  colors: [string, string, string]
): ResolvedLiquidColors {
  const isDark = detectDarkTheme(root, reader);
  const fallbackA = isDark ? "#0a0a0b" : "#ffffff";
  const fallbackB = isDark ? "#2b2b2e" : "#dcdcdf";
  const fallbackC = isDark ? "#66666d" : "#9f9fa7";

  return {
    a: resolveThemeColor(reader, colors[0], fallbackA).linear,
    b: resolveThemeColor(reader, colors[1], fallbackB).linear,
    c: resolveThemeColor(reader, colors[2], fallbackC).linear,
  };
}

export const LiquidGradientBackground = React.forwardRef<
  HTMLDivElement,
  LiquidGradientBackgroundProps
>(function LiquidGradientBackground(
  {
    colors,
    speed = 0.45,
    scale = 1,
    grain = 0.07,
    distortion = 0.55,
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

  const safeSpeed = clamp(speed, 0, 3);
  const safeScale = clamp(scale, 0.4, 2.4);
  const safeGrain = clamp(grain, 0, 0.5);
  const safeDistortion = clamp(distortion, 0, 1.5);
  const paletteKey = (colors ?? DEFAULT_COLORS)
    .map((value) => (typeof value === "string" ? value.trim() : ""))
    .filter(Boolean)
    .slice(0, 3)
    .join("\u0000");
  const palette = normaliseColors(colors);
  const animateRule = !reducedMotion && !disableAnimation && safeSpeed > 0;
  const fallbackCss = fallbackStyle(palette, safeGrain);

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
    let mouseX = OFFSCREEN_MOUSE;
    let mouseY = OFFSCREEN_MOUSE;
    let targetX = 0;
    let targetY = 0;

    const setWebglActive = (active: boolean) => {
      if (fallback) fallback.style.visibility = active ? "hidden" : "visible";
      canvas.style.visibility = active ? "visible" : "hidden";
    };

    const uploadFrame = () => {
      if (!renderer) return;
      renderer.setUniform3f("uColorA", resolved.a[0], resolved.a[1], resolved.a[2]);
      renderer.setUniform3f("uColorB", resolved.b[0], resolved.b[1], resolved.b[2]);
      renderer.setUniform3f("uColorC", resolved.c[0], resolved.c[1], resolved.c[2]);
      renderer.setUniform1f("uTime", elapsed);
      renderer.setUniform1f("uScale", safeScale);
      renderer.setUniform1f("uGrain", safeGrain);
      renderer.setUniform1f("uDistortion", safeDistortion);
      renderer.setUniform2f("uMouse", mouseX, mouseY);
      renderer.setUniform1f("uMouseActive", mouseActive);
      renderer.setUniform1f("uContentSafe", contentSafe ? 1 : 0);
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

      const aimX = pointerActive ? targetX : OFFSCREEN_MOUSE;
      const aimY = pointerActive ? targetY : OFFSCREEN_MOUSE;
      const ease = 1 - Math.exp(-8 * delta);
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
      renderer.resize(width, height, dpr, 0.8);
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

    const syncPointerMode = () => {
      finePointer = matchesFinePointer();
      if (!interactive()) {
        pointerActive = false;
      }
    };

    const interactive = () =>
      enableMouseInteraction && animateRule && finePointer;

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
    safeDistortion,
    safeGrain,
    safeScale,
    safeSpeed,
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
        data-liquid-fallback=""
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

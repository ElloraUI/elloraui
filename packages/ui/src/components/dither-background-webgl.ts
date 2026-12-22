/**
 * Minimal raw-WebGL renderer for `DitherBackground`.
 *
 * The full-screen triangle, shader compile/link, uniform lookups and resize
 * handling live in `background-webgl.ts`; this file supplies only the
 * ordered-dither fragment program and its typed option mapping.
 */

import {
  createFullscreenRenderer,
  type FullscreenRenderer,
} from "./background-webgl";

export type DitherColor = readonly [number, number, number];

export interface DitherRenderOptions {
  /** Linear RGB wave color. */
  waveColor: DitherColor;
  /** Linear RGB pointer highlight color. */
  highlightColor: DitherColor;
  /** Linear RGB page background. */
  backgroundColor: DitherColor;
  /** Number of quantized color levels in the field. */
  colorNum: number;
  /** CSS pixel size of one dithered cell. */
  pixelSize: number;
  /** Wave animation speed multiplier. */
  waveSpeed: number;
  /** Spatial noise frequency multiplier. */
  waveFrequency: number;
  /** Wave contrast/amplitude multiplier. */
  waveAmplitude: number;
  /** Smoothed pointer position in normalized canvas UV (0..1). */
  mouseX: number;
  /** Smoothed pointer position in normalized canvas UV (0..1). */
  mouseY: number;
  /** Pointer influence radius normalized to the canvas height. */
  mouseRadius: number;
  /** Gently damp the field behind the centered content. */
  contentSafe: boolean;
  /** Maximum mix between the background and the wave color. */
  maxIntensity: number;
}

export interface DitherSize {
  /** Internal pixel width after `pixelSize` reduction. */
  width: number;
  /** Internal pixel height after `pixelSize` reduction. */
  height: number;
}

export interface DitherRenderer {
  /** Resize the internal framebuffer to `cssSize * dpr / pixelSize`. */
  resize(
    cssWidth: number,
    cssHeight: number,
    dpr: number,
    pixelSize: number
  ): DitherSize;
  /** Write the latest theme, wave and pointer values to GL uniforms. */
  setOptions(options: DitherRenderOptions): void;
  /** Draw one frame at `time` (seconds). */
  draw(time: number): void;
  /** Delete every GL object created by this renderer. */
  dispose(): void;
}

const FRAGMENT_BODY = `
uniform vec2 uResolution;
uniform float uTime;
uniform vec3 uWaveColor;
uniform vec3 uHighlightColor;
uniform vec3 uBackgroundColor;
uniform float uColorNum;
uniform float uPixelSize;
uniform float uWaveSpeed;
uniform float uWaveFrequency;
uniform float uWaveAmplitude;
uniform vec2 uMouse;
uniform float uMouseRadius;
uniform float uContentSafe;
uniform float uMaxIntensity;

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

  for (int i = 0; i < 3; i++) {
    value += amplitude * valueNoise(p);
    p = rotation * p * 2.03 + vec2(11.7, 7.3);
    amplitude *= 0.5;
  }

  // Normalize the three octaves (0.5 + 0.25 + 0.125) back to 0..1.
  return value / 0.875;
}

// 2x2 Bayer matrix, expanded recursively into the 8x8 ordered-dither matrix.
float bayer2(vec2 a) {
  a = floor(a);
  return fract(a.x / 2.0 + a.y * a.y * 0.75);
}

float bayer4(vec2 a) {
  return bayer2(0.5 * a) * 0.25 + bayer2(a);
}

float bayer8(vec2 a) {
  return bayer4(0.5 * a) * 0.25 + bayer2(a);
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
  vec2 p = (uv - 0.5) * vec2(aspect, 1.0);

  float speed = max(uWaveSpeed, 0.0);
  float frequency = max(uWaveFrequency, 0.05);
  float t = uTime * speed;

  // Quiet the field behind centered content without flattening the edges.
  vec2 centerVec = (uv - 0.5) / vec2(0.52, 0.44);
  float centerMask = 1.0 - smoothstep(0.3, 1.1, length(centerVec));
  float safe = mix(1.0, 0.14, centerMask * clamp(uContentSafe, 0.0, 1.0));

  // Soft aspect-corrected pointer well.
  vec2 mousePoint = (uMouse - 0.5) * vec2(aspect, 1.0);
  vec2 toMouse = p - mousePoint;
  float mouseDistance = length(toMouse);
  float mouseRadius = max(uMouseRadius, 0.05);
  float mouseInfluence =
    1.0 - smoothstep(mouseRadius * 0.06, mouseRadius, mouseDistance);
  float ripple =
    0.5 + 0.5 * sin(mouseDistance / mouseRadius * 14.0 - uTime * 2.6);
  float disturbance = mouseInfluence * (0.62 + 0.38 * ripple);
  vec2 radial = toMouse / max(mouseDistance, 0.0001);
  vec2 bend = radial * disturbance * 0.06;

  // Domain-warped fbm: a smooth travelling warp bends the main field.
  vec2 flow = vec2(t * 0.05, -t * 0.035);
  vec2 samplePoint = p * frequency * 1.35 + flow + bend;
  vec2 warp = 0.5 + 0.5 * vec2(
    sin(samplePoint.y * 1.7 + samplePoint.x * 0.9 + flow.x * 2.2),
    cos(samplePoint.x * 1.5 - samplePoint.y * 0.7 + flow.y * 2.2)
  );
  float field = fbm(
    p * frequency * 1.1 +
      2.15 * warp +
      vec2(-flow.y * 0.9, flow.x * 0.9) +
      bend * 0.5
  );

  // Rolling wave contours ride over the warped noise.
  float phase =
    (p.x * 0.95 + p.y * 0.42 + field * 1.65 + warp.x * 0.45) *
      frequency * 2.3 -
    t * 0.7;
  float bands = 0.5 + 0.5 * sin(phase);
  float waves = smoothstep(0.2, 0.78, field);
  float intensity = mix(waves, waves * (0.45 + 0.55 * bands), 0.7);
  intensity *= clamp(uWaveAmplitude, 0.0, 2.0) * safe;
  intensity = clamp(intensity + disturbance * 0.22 * safe, 0.0, 1.0);

  // Pointer heat nudges the wave toward the highlight tint.
  vec3 waveColor =
    mix(uWaveColor, uHighlightColor, clamp(mouseInfluence * 0.5, 0.0, 0.5));

  // Soft elliptical vignette fades the field into the page background at the
  // edges without a compositor mask on the animated canvas.
  vec2 edge = (uv - 0.5) / vec2(0.86, 0.78);
  float vignette = 1.0 - smoothstep(0.46, 1.0, length(edge));
  intensity *= vignette;

  // 8x8 Bayer ordered dithering into a handful of blue-over-background levels.
  float levels = max(2.0, floor(uColorNum + 0.5));
  float steps = levels - 1.0;
  float threshold = bayer8(floor(fragCoord));
  float level = clamp(floor(intensity * steps + threshold), 0.0, steps);
  float amount = (level / steps) * clamp(uMaxIntensity, 0.0, 1.0);

  vec3 color = mix(uBackgroundColor, waveColor, amount);
  return vec4(linearToSrgb(color), 1.0);
}
`;

const UNIFORM_NAMES = [
  "uResolution",
  "uTime",
  "uWaveColor",
  "uHighlightColor",
  "uBackgroundColor",
  "uColorNum",
  "uPixelSize",
  "uWaveSpeed",
  "uWaveFrequency",
  "uWaveAmplitude",
  "uMouse",
  "uMouseRadius",
  "uContentSafe",
  "uMaxIntensity",
] as const;

export function createDitherRenderer(
  canvas: HTMLCanvasElement
): DitherRenderer | null {
  const fullscreen: FullscreenRenderer | null = createFullscreenRenderer(
    canvas,
    {
      fragmentBody: FRAGMENT_BODY,
      uniformNames: UNIFORM_NAMES,
    }
  );
  if (!fullscreen) return null;

  let disposed = false;

  return {
    resize(cssWidth, cssHeight, dpr, pixelSize) {
      if (disposed) return { width: 1, height: 1 };

      const cell = Math.max(1, pixelSize || 1);
      const size = fullscreen.resize(cssWidth, cssHeight, dpr, 1 / cell);
      fullscreen.setUniform1f("uPixelSize", cell);
      return size;
    },

    setOptions(options) {
      if (disposed) return;

      fullscreen.setUniform3f(
        "uWaveColor",
        options.waveColor[0],
        options.waveColor[1],
        options.waveColor[2]
      );
      fullscreen.setUniform3f(
        "uHighlightColor",
        options.highlightColor[0],
        options.highlightColor[1],
        options.highlightColor[2]
      );
      fullscreen.setUniform3f(
        "uBackgroundColor",
        options.backgroundColor[0],
        options.backgroundColor[1],
        options.backgroundColor[2]
      );
      fullscreen.setUniform1f("uColorNum", options.colorNum);
      fullscreen.setUniform1f("uPixelSize", options.pixelSize);
      fullscreen.setUniform1f("uWaveSpeed", options.waveSpeed);
      fullscreen.setUniform1f("uWaveFrequency", options.waveFrequency);
      fullscreen.setUniform1f("uWaveAmplitude", options.waveAmplitude);
      fullscreen.setUniform2f("uMouse", options.mouseX, options.mouseY);
      fullscreen.setUniform1f("uMouseRadius", options.mouseRadius);
      fullscreen.setUniform1f("uContentSafe", options.contentSafe ? 1 : 0);
      fullscreen.setUniform1f("uMaxIntensity", options.maxIntensity);
    },

    draw(time) {
      if (disposed) return;
      fullscreen.setUniform1f("uTime", time);
      fullscreen.draw();
    },

    dispose() {
      if (disposed) return;
      disposed = true;
      fullscreen.dispose();
    },
  };
}

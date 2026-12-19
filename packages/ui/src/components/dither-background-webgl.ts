/**
 * Minimal raw-WebGL renderer for `DitherBackground`.
 *
 * This file is intentionally dependency-free: it compiles one full-screen
 * triangle and one fragment shader (WebGL2 first, WebGL1 as a fallback),
 * exposes the uniforms the dithered wave field needs, and owns the GL
 * resources cleanly. React and DOM concerns stay in the component.
 */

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

const VERTEX_BODY = `attribute vec2 aPosition;
void main() {
  gl_Position = vec4(aPosition, 0.0, 1.0);
}
`;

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

vec4 renderDither(vec2 fragCoord) {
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

function vertexSource(webgl2: boolean): string {
  return webgl2
    ? `#version 300 es
in vec2 aPosition;
void main() {
  gl_Position = vec4(aPosition, 0.0, 1.0);
}
`
    : VERTEX_BODY;
}

function fragmentSource(webgl2: boolean): string {
  const precision = webgl2
    ? "precision highp float;"
    : `#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif`;
  const output = webgl2 ? "out vec4 outColor;\n" : "";
  const main = webgl2
    ? "outColor = renderDither(gl_FragCoord.xy);"
    : "gl_FragColor = renderDither(gl_FragCoord.xy);";
  const version = webgl2 ? "#version 300 es\n" : "";

  return `${version}${precision}
${output}${FRAGMENT_BODY}
void main() {
  ${main}
}
`;
}

type GL = WebGLRenderingContext | WebGL2RenderingContext;

function compileShader(
  gl: GL,
  type: number,
  source: string
): WebGLShader | null {
  const shader = gl.createShader(type);
  if (!shader) return null;

  gl.shaderSource(shader, source);
  gl.compileShader(shader);

  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    gl.deleteShader(shader);
    return null;
  }

  return shader;
}

function createProgram(gl: GL, webgl2: boolean): WebGLProgram | null {
  const vertex = compileShader(gl, gl.VERTEX_SHADER, vertexSource(webgl2));
  if (!vertex) return null;

  const fragment = compileShader(
    gl,
    gl.FRAGMENT_SHADER,
    fragmentSource(webgl2)
  );
  if (!fragment) {
    gl.deleteShader(vertex);
    return null;
  }

  const program = gl.createProgram();
  if (!program) {
    gl.deleteShader(vertex);
    gl.deleteShader(fragment);
    return null;
  }

  gl.attachShader(program, vertex);
  gl.attachShader(program, fragment);
  gl.linkProgram(program);

  // Shaders can be detached/deleted once linked; the program keeps them.
  gl.detachShader(program, vertex);
  gl.detachShader(program, fragment);
  gl.deleteShader(vertex);
  gl.deleteShader(fragment);

  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    gl.deleteProgram(program);
    return null;
  }

  return program;
}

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

type UniformName = (typeof UNIFORM_NAMES)[number];

type UniformMap = Partial<Record<UniformName, WebGLUniformLocation | null>>;

export function createDitherRenderer(
  canvas: HTMLCanvasElement
): DitherRenderer | null {
  const attributes: WebGLContextAttributes = {
    alpha: false,
    antialias: false,
    depth: false,
    stencil: false,
    premultipliedAlpha: false,
    preserveDrawingBuffer: false,
  };

  let gl: GL | null = null;
  let webgl2 = false;

  try {
    const context2d = canvas.getContext("webgl2", attributes) as
      | WebGL2RenderingContext
      | null;
    if (context2d) {
      gl = context2d;
      webgl2 = true;
    }
  } catch {
    gl = null;
  }

  if (!gl) {
    try {
      gl = canvas.getContext("webgl", attributes) as
        | WebGLRenderingContext
        | null;
    } catch {
      gl = null;
    }
  }

  if (!gl) return null;

  const context: GL = gl;
  const program = createProgram(context, webgl2);
  if (!program) return null;

  const buffer = context.createBuffer();
  if (!buffer) {
    context.deleteProgram(program);
    return null;
  }

  const attribute = context.getAttribLocation(program, "aPosition");
  if (attribute < 0) {
    context.deleteBuffer(buffer);
    context.deleteProgram(program);
    return null;
  }

  context.bindBuffer(context.ARRAY_BUFFER, buffer);
  context.bufferData(
    context.ARRAY_BUFFER,
    new Float32Array([-1, -1, 3, -1, -1, 3]),
    context.STATIC_DRAW
  );

  context.disable(context.DEPTH_TEST);
  context.disable(context.BLEND);
  context.disable(context.CULL_FACE);
  context.useProgram(program);
  context.enableVertexAttribArray(attribute);
  context.vertexAttribPointer(attribute, 2, context.FLOAT, false, 0, 0);

  const uniforms: UniformMap = {};
  for (const name of UNIFORM_NAMES) {
    uniforms[name] = context.getUniformLocation(program, name);
  }

  let disposed = false;

  function uniform1f(name: UniformName, value: number) {
    const location = uniforms[name];
    if (location) context.uniform1f(location, value);
  }

  function uniform2f(name: UniformName, x: number, y: number) {
    const location = uniforms[name];
    if (location) context.uniform2f(location, x, y);
  }

  function uniform3f(name: UniformName, color: DitherColor) {
    const location = uniforms[name];
    if (location) context.uniform3f(location, color[0], color[1], color[2]);
  }

  return {
    resize(cssWidth, cssHeight, dpr, pixelSize) {
      if (disposed) return { width: 1, height: 1 };

      const cell = Math.max(1, pixelSize || 1);
      const safeDpr = Math.min(Math.max(dpr || 1, 1), 2);
      const width = Math.max(1, Math.round((cssWidth * safeDpr) / cell));
      const height = Math.max(1, Math.round((cssHeight * safeDpr) / cell));

      if (canvas.width !== width) canvas.width = width;
      if (canvas.height !== height) canvas.height = height;

      context.viewport(0, 0, width, height);
      uniform2f("uResolution", width, height);
      uniform1f("uPixelSize", cell);

      return { width, height };
    },

    setOptions(options) {
      if (disposed) return;

      uniform3f("uWaveColor", options.waveColor);
      uniform3f("uHighlightColor", options.highlightColor);
      uniform3f("uBackgroundColor", options.backgroundColor);
      uniform1f("uColorNum", options.colorNum);
      uniform1f("uPixelSize", options.pixelSize);
      uniform1f("uWaveSpeed", options.waveSpeed);
      uniform1f("uWaveFrequency", options.waveFrequency);
      uniform1f("uWaveAmplitude", options.waveAmplitude);
      uniform2f("uMouse", options.mouseX, options.mouseY);
      uniform1f("uMouseRadius", options.mouseRadius);
      uniform1f("uContentSafe", options.contentSafe ? 1 : 0);
      uniform1f("uMaxIntensity", options.maxIntensity);
    },

    draw(time) {
      if (disposed) return;

      uniform1f("uTime", time);
      context.drawArrays(context.TRIANGLES, 0, 3);
    },

    dispose() {
      if (disposed) return;
      disposed = true;

      if (context.isContextLost()) return;

      context.disableVertexAttribArray(attribute);
      context.deleteBuffer(buffer);
      context.deleteProgram(program);
    },
  };
}

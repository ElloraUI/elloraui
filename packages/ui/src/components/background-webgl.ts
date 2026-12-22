/**
 * Dependency-free raw-WebGL helpers shared by the shader backgrounds.
 *
 * Each background compiles a single full-screen triangle around its own
 * fragment body. This module owns context creation (WebGL2 first, WebGL1 as
 * a fallback), shader compilation, uniform lookups, resize with a DPR cap,
 * context-loss listeners and resource disposal.
 */

export type BackgroundGL = WebGLRenderingContext | WebGL2RenderingContext;

export interface BackgroundContextAttributes {
  alpha?: boolean;
  antialias?: boolean;
  depth?: boolean;
  stencil?: boolean;
  premultipliedAlpha?: boolean;
  preserveDrawingBuffer?: boolean;
}

export interface FullscreenRendererOptions {
  /**
   * Fragment shader body (uniforms + helper functions). It should define
   * `vec4 render(vec2 fragCoord)` unless a custom `fragmentMain` is passed.
   */
  fragmentBody: string;
  /** Uniform names to look up eagerly. */
  uniformNames: readonly string[];
  /** Custom `void main()` body. Defaults to calling `render`. */
  fragmentMain?: string;
  /** Context attributes. Defaults to an opaque, unantialiased surface. */
  contextAttributes?: BackgroundContextAttributes;
}

export interface FullscreenRenderer {
  readonly gl: BackgroundGL;
  readonly webgl2: boolean;
  readonly canvas: HTMLCanvasElement;
  /**
   * Size the backing store from CSS pixels and a capped DPR (max 2),
   * multiplied by an optional resolution scale. Updates the viewport and
   * `uResolution` when present.
   */
  resize(
    cssWidth: number,
    cssHeight: number,
    dpr: number,
    resolutionScale?: number
  ): { width: number; height: number };
  setUniform1f(name: string, value: number): void;
  setUniform2f(name: string, x: number, y: number): void;
  setUniform3f(name: string, x: number, y: number, z: number): void;
  setUniform4f(name: string, x: number, y: number, z: number, w: number): void;
  setUniform1fv(name: string, values: Float32Array): void;
  setUniform2fv(name: string, values: Float32Array): void;
  setUniform4fv(name: string, values: Float32Array): void;
  draw(): void;
  dispose(): void;
}

const VERTEX_WEBGL2 = `#version 300 es
in vec2 aPosition;
void main() {
  gl_Position = vec4(aPosition, 0.0, 1.0);
}
`;

const VERTEX_WEBGL1 = `attribute vec2 aPosition;
void main() {
  gl_Position = vec4(aPosition, 0.0, 1.0);
}
`;

function compileShader(
  gl: BackgroundGL,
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

function linkProgram(
  gl: BackgroundGL,
  vertexSource: string,
  fragmentSource: string
): WebGLProgram | null {
  const vertex = compileShader(gl, gl.VERTEX_SHADER, vertexSource);
  if (!vertex) return null;

  const fragment = compileShader(gl, gl.FRAGMENT_SHADER, fragmentSource);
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

function buildFragmentSource(
  webgl2: boolean,
  body: string,
  main?: string
): string {
  const precision = webgl2
    ? "precision highp float;"
    : `#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif`;
  const version = webgl2 ? "#version 300 es\n" : "";
  const output = webgl2 ? "out vec4 elloraOut;\n" : "";
  const defaultMain = webgl2
    ? "elloraOut = render(gl_FragCoord.xy);"
    : "gl_FragColor = render(gl_FragCoord.xy);";

  return `${version}${precision}
${output}${body}
void main() {
  ${main ?? defaultMain}
}
`;
}

/** Request a WebGL2 context first and fall back to WebGL1. */
export function acquireBackgroundContext(
  canvas: HTMLCanvasElement,
  attributes: BackgroundContextAttributes = {}
): { gl: BackgroundGL; webgl2: boolean } | null {
  const contextAttributes: WebGLContextAttributes = {
    alpha: attributes.alpha ?? false,
    antialias: attributes.antialias ?? false,
    depth: attributes.depth ?? false,
    stencil: attributes.stencil ?? false,
    premultipliedAlpha: attributes.premultipliedAlpha ?? false,
    preserveDrawingBuffer: attributes.preserveDrawingBuffer ?? false,
  };

  let gl: BackgroundGL | null = null;
  let webgl2 = false;

  try {
    const context2d = canvas.getContext("webgl2", contextAttributes) as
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
      gl = canvas.getContext("webgl", contextAttributes) as
        | WebGLRenderingContext
        | null;
    } catch {
      gl = null;
    }
  }

  return gl ? { gl, webgl2 } : null;
}

/** Create a single-triangle full-screen renderer around a fragment body. */
export function createFullscreenRenderer(
  canvas: HTMLCanvasElement,
  options: FullscreenRendererOptions
): FullscreenRenderer | null {
  const acquired = acquireBackgroundContext(
    canvas,
    options.contextAttributes
  );
  if (!acquired) return null;

  const { gl, webgl2 } = acquired;
  const program = linkProgram(
    gl,
    webgl2 ? VERTEX_WEBGL2 : VERTEX_WEBGL1,
    buildFragmentSource(webgl2, options.fragmentBody, options.fragmentMain)
  );
  if (!program) return null;

  const buffer = gl.createBuffer();
  if (!buffer) {
    gl.deleteProgram(program);
    return null;
  }

  const attribute = gl.getAttribLocation(program, "aPosition");
  if (attribute < 0) {
    gl.deleteBuffer(buffer);
    gl.deleteProgram(program);
    return null;
  }

  gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
  gl.bufferData(
    gl.ARRAY_BUFFER,
    new Float32Array([-1, -1, 3, -1, -1, 3]),
    gl.STATIC_DRAW
  );

  gl.disable(gl.DEPTH_TEST);
  gl.disable(gl.BLEND);
  gl.disable(gl.CULL_FACE);
  gl.useProgram(program);
  gl.enableVertexAttribArray(attribute);
  gl.vertexAttribPointer(attribute, 2, gl.FLOAT, false, 0, 0);

  const uniforms = new Map<string, WebGLUniformLocation | null>();
  for (const name of options.uniformNames) {
    uniforms.set(name, gl.getUniformLocation(program, name));
  }

  let disposed = false;

  const location = (name: string): WebGLUniformLocation | null => {
    if (disposed) return null;
    if (!uniforms.has(name)) {
      uniforms.set(name, gl.getUniformLocation(program, name));
    }
    return uniforms.get(name) ?? null;
  };

  return {
    gl,
    webgl2,
    canvas,

    resize(cssWidth, cssHeight, dpr, resolutionScale = 1) {
      if (disposed) return { width: 1, height: 1 };

      const safeDpr = Math.min(Math.max(dpr || 1, 1), 2);
      const safeScale =
        Number.isFinite(resolutionScale) && resolutionScale > 0
          ? resolutionScale
          : 1;
      const width = Math.max(
        1,
        Math.round(Math.max(1, cssWidth) * safeDpr * safeScale)
      );
      const height = Math.max(
        1,
        Math.round(Math.max(1, cssHeight) * safeDpr * safeScale)
      );

      if (canvas.width !== width) canvas.width = width;
      if (canvas.height !== height) canvas.height = height;

      gl.viewport(0, 0, width, height);

      const resolution = location("uResolution");
      if (resolution) gl.uniform2f(resolution, width, height);

      return { width, height };
    },

    setUniform1f(name, value) {
      const target = location(name);
      if (target) gl.uniform1f(target, value);
    },

    setUniform2f(name, x, y) {
      const target = location(name);
      if (target) gl.uniform2f(target, x, y);
    },

    setUniform3f(name, x, y, z) {
      const target = location(name);
      if (target) gl.uniform3f(target, x, y, z);
    },

    setUniform4f(name, x, y, z, w) {
      const target = location(name);
      if (target) gl.uniform4f(target, x, y, z, w);
    },

    setUniform1fv(name, values) {
      const target = location(name);
      if (target) gl.uniform1fv(target, values);
    },

    setUniform2fv(name, values) {
      const target = location(name);
      if (target) gl.uniform2fv(target, values);
    },

    setUniform4fv(name, values) {
      const target = location(name);
      if (target) gl.uniform4fv(target, values);
    },

    draw() {
      if (disposed || gl.isContextLost()) return;
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    },

    dispose() {
      if (disposed) return;
      disposed = true;
      uniforms.clear();

      if (gl.isContextLost()) return;

      gl.disableVertexAttribArray(attribute);
      gl.deleteBuffer(buffer);
      gl.deleteProgram(program);
    },
  };
}

export interface WebGLContextHandlers {
  onLost: () => void;
  onRestored: () => void;
}

/**
 * Listen for WebGL context loss and restoration. Context loss calls
 * `preventDefault()` so the browser is allowed to restore the context.
 */
export function watchWebGLContext(
  canvas: HTMLCanvasElement,
  handlers: WebGLContextHandlers
): () => void {
  const handleLost = (event: Event) => {
    event.preventDefault();
    handlers.onLost();
  };
  const handleRestored = () => {
    handlers.onRestored();
  };

  canvas.addEventListener("webglcontextlost", handleLost, false);
  canvas.addEventListener("webglcontextrestored", handleRestored, false);

  return () => {
    canvas.removeEventListener("webglcontextlost", handleLost);
    canvas.removeEventListener("webglcontextrestored", handleRestored);
  };
}


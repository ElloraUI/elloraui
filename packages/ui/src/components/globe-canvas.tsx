"use client";

import * as React from "react";
import type * as Three from "three";

import { cn } from "../lib/cn";
import { clamp, lerp } from "../lib/motion-engine";
import { usePrefersReducedMotion } from "../lib/motion";
import {
  readCssVariable,
  useInViewPause,
  useThemeVersion,
} from "../lib/spatial";

import type { GlobeArc, GlobeMarker } from "./globe";

interface GlobeCanvasProps {
  markers: GlobeMarker[];
  arcs: GlobeArc[];
  autoRotateSpeed: number;
  initialFocus: { lat: number; lng: number };
  textureBasePath: string;
  showAtmosphere: boolean;
  onMarkerClick?: (marker: GlobeMarker) => void;
  onReadyChange: (ready: boolean) => void;
}

interface WorldApi {
  setArcs: (arcs: GlobeArc[]) => void;
  setTheme: () => void;
  setShowAtmosphere: (show: boolean) => void;
  setActive: (active: boolean) => void;
  markDirty: () => void;
}

interface InteractionState {
  rotationX: number;
  rotationY: number;
  velocityX: number;
  velocityY: number;
  dragging: boolean;
  pointerId: number | null;
  lastX: number;
  lastY: number;
  lastMoveTime: number;
  lastInteraction: number;
  autoBlend: number;
  dirty: boolean;
  ready: boolean;
}

const DEG2RAD = Math.PI / 180;
const MAX_TILT = 1.12;
const DRAG_SPEED_Y = 0.0062;
const DRAG_SPEED_X = 0.0042;
const AUTO_RESUME_DELAY = 1500;
const HALO_EXTENT = 1.32;

const MARKER_SIZE = 20;
const MARKER_OFFSET = MARKER_SIZE / 2;

function supportsWebGL(): boolean {
  if (typeof window === "undefined") return false;
  if (typeof WebGL2RenderingContext === "undefined") return false;

  try {
    const probe = document.createElement("canvas");
    const context = probe.getContext("webgl2");
    if (!context) return false;
    context.getExtension("WEBGL_lose_context")?.loseContext();
    return true;
  } catch {
    return false;
  }
}

const EARTH_VERTEX = /* glsl */ `
  varying vec2 vUv;
  varying vec3 vNormal;
  varying vec3 vViewDir;

  void main() {
    vUv = uv;
    vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
    vNormal = normalize(normalMatrix * normal);
    vViewDir = normalize(-mvPosition.xyz);
    gl_Position = projectionMatrix * mvPosition;
  }
`;

const EARTH_FRAGMENT = /* glsl */ `
  uniform sampler2D uDay;
  uniform sampler2D uNight;
  uniform sampler2D uSpecular;
  uniform vec3 uAtmosphere;
  uniform float uAtmosphereStrength;

  varying vec2 vUv;
  varying vec3 vNormal;
  varying vec3 vViewDir;

  void main() {
    vec3 normal = normalize(vNormal);
    vec3 viewDir = normalize(vViewDir);
    vec3 sunDir = normalize(vec3(-0.55, 0.42, 0.78));

    float ndl = dot(normal, sunDir);
    float daylight = smoothstep(-0.16, 0.32, ndl);

    vec3 day = texture2D(uDay, vUv).rgb;
    vec3 night = texture2D(uNight, vUv).rgb;
    float ocean = texture2D(uSpecular, vUv).r;

    float diffuse = clamp(ndl, 0.0, 1.0);
    vec3 dayLit = day * (0.10 + 1.08 * pow(diffuse, 0.78));

    vec3 halfDir = normalize(sunDir + viewDir);
    float sparkle = pow(max(dot(normal, halfDir), 0.0), 42.0);
    dayLit += vec3(1.0, 0.95, 0.86) * sparkle * ocean * daylight * 0.42;

    vec3 nightLit = night * vec3(1.0, 0.82, 0.55) * 1.15;
    vec3 color = mix(nightLit, dayLit, daylight);

    float limb = 1.0 - clamp(dot(normal, viewDir), 0.0, 1.0);
    color *= 1.0 - 0.28 * pow(limb, 2.0);

    float fresnel = pow(limb, 2.8);
    float sunFacing = smoothstep(-0.5, 0.55, ndl);
    color += uAtmosphere * fresnel * (0.14 + 0.5 * sunFacing) * uAtmosphereStrength;

    gl_FragColor = vec4(color, 1.0);
    #include <colorspace_fragment>
  }
`;

const CLOUD_FRAGMENT = /* glsl */ `
  uniform sampler2D uClouds;
  uniform vec3 uAtmosphere;
  uniform float uAtmosphereStrength;

  varying vec2 vUv;
  varying vec3 vNormal;
  varying vec3 vViewDir;

  void main() {
    vec4 cloud = texture2D(uClouds, vUv);
    if (cloud.a < 0.01) discard;

    vec3 normal = normalize(vNormal);
    vec3 sunDir = normalize(vec3(-0.55, 0.42, 0.78));
    float ndl = dot(normal, sunDir);
    float daylight = smoothstep(-0.22, 0.38, ndl);

    vec3 warm = vec3(1.0, 0.985, 0.96);
    vec3 cool = vec3(0.26, 0.33, 0.46);
    vec3 tint = mix(cool, warm, daylight);

    float limb = 1.0 - clamp(dot(normal, normalize(vViewDir)), 0.0, 1.0);
    tint += uAtmosphere * limb * 0.35 * uAtmosphereStrength;

    float alpha = cloud.a * mix(0.1, 0.82, daylight);
    gl_FragColor = vec4(cloud.rgb * tint, alpha);
    #include <colorspace_fragment>
  }
`;

const HALO_VERTEX = /* glsl */ `
  varying vec2 vLocal;

  void main() {
    vLocal = position.xy;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const HALO_FRAGMENT = /* glsl */ `
  uniform vec3 uColor;
  uniform float uStrength;

  varying vec2 vLocal;

  void main() {
    float r = length(vLocal);
    float inner = smoothstep(0.97, 1.01, r);
    float outer = 1.0 - smoothstep(1.0, 1.32, r);
    float falloff = pow(clamp(outer, 0.0, 1.0), 2.4);

    vec2 dir = r > 0.0001 ? vLocal / r : vec2(0.0);
    float sun = smoothstep(-0.9, 0.8, dot(dir, normalize(vec2(-0.62, 0.5))));
    float intensity = inner * falloff * mix(0.22, 1.0, sun) * uStrength;

    gl_FragColor = vec4(uColor * intensity * 0.72, intensity * 0.72);
    #include <colorspace_fragment>
  }
`;

function latLngToVector(
  T: typeof import("three"),
  lat: number,
  lng: number
): Three.Vector3 {
  const phi = (90 - lat) * DEG2RAD;
  const theta = (lng + 180) * DEG2RAD;
  const sinPhi = Math.sin(phi);

  return new T.Vector3(
    -sinPhi * Math.cos(theta),
    Math.cos(phi),
    sinPhi * Math.sin(theta)
  );
}

function hideMarker(element: HTMLElement) {
  element.style.opacity = "0";
  element.style.pointerEvents = "none";
  element.tabIndex = -1;
  element.dataset.visible = "false";
  element.setAttribute("aria-hidden", "true");
}

/**
 * Imperative WebGL renderer for the Globe. Mounted behind the static SVG
 * fallback; heavy `three` code is fetched only after WebGL support is checked
 * and the component is mounted.
 */
export function GlobeCanvas({
  markers,
  arcs,
  autoRotateSpeed,
  initialFocus,
  textureBasePath,
  showAtmosphere,
  onMarkerClick,
  onReadyChange,
}: GlobeCanvasProps) {
  const containerRef = React.useRef<HTMLDivElement>(null);
  const canvasRef = React.useRef<HTMLCanvasElement>(null);
  const markerElsRef = React.useRef<Array<HTMLElement | null>>([]);
  const worldRef = React.useRef<WorldApi | null>(null);
  const physicsRef = React.useRef<InteractionState>({
    rotationX: clamp(initialFocus.lat * DEG2RAD, -MAX_TILT, MAX_TILT),
    rotationY: -(Math.PI / 2 + initialFocus.lng * DEG2RAD),
    velocityX: 0,
    velocityY: 0,
    dragging: false,
    pointerId: null,
    lastX: 0,
    lastY: 0,
    lastMoveTime: 0,
    lastInteraction: -1e9,
    autoBlend: 0,
    dirty: true,
    ready: false,
  });

  const [ready, setReady] = React.useState(false);
  const [isDragging, setIsDragging] = React.useState(false);

  const active = useInViewPause(containerRef);
  const reducedMotion = usePrefersReducedMotion();
  const themeVersion = useThemeVersion();

  const markersRef = React.useRef(markers);
  const arcsRef = React.useRef(arcs);
  const speedRef = React.useRef(autoRotateSpeed);
  const reducedRef = React.useRef(reducedMotion);
  const hoverHoldRef = React.useRef(false);
  const focusHoldRef = React.useRef(false);
  const markerDirtyRef = React.useRef(true);
  const onReadyChangeRef = React.useRef(onReadyChange);
  const activeRef = React.useRef(active);

  /* Latest-value refs so the WebGL world is never rebuilt for prop changes. */
  React.useEffect(() => {
    markersRef.current = markers;
    markerDirtyRef.current = true;
    markerElsRef.current.length = markers.length;
    const arcsFollowMarkers = arcsRef.current.some(
      (arc) => typeof arc.from === "string" || typeof arc.to === "string"
    );
    if (arcsFollowMarkers) worldRef.current?.setArcs(arcsRef.current);
    worldRef.current?.markDirty();
  }, [markers]);

  React.useEffect(() => {
    arcsRef.current = arcs;
    worldRef.current?.setArcs(arcs);
    worldRef.current?.markDirty();
  }, [arcs]);

  React.useEffect(() => {
    speedRef.current = autoRotateSpeed;
    worldRef.current?.markDirty();
  }, [autoRotateSpeed]);

  React.useEffect(() => {
    reducedRef.current = reducedMotion;
    if (reducedMotion) {
      const physics = physicsRef.current;
      physics.velocityX = 0;
      physics.velocityY = 0;
      physics.autoBlend = 0;
    }
    worldRef.current?.markDirty();
  }, [reducedMotion]);

  React.useEffect(() => {
    worldRef.current?.setShowAtmosphere(showAtmosphere);
  }, [showAtmosphere]);

  React.useEffect(() => {
    worldRef.current?.setTheme();
  }, [themeVersion]);

  React.useEffect(() => {
    onReadyChangeRef.current = onReadyChange;
  }, [onReadyChange]);

  React.useEffect(() => {
    const container = containerRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas) return;

    onReadyChangeRef.current(false);
    if (!supportsWebGL()) return;

    let cancelled = false;
    let failed = false;
    let running = false;
    let rafId = 0;
    let lastFrame = 0;
    let width = 0;
    let height = 0;
    let three: typeof import("three") | null = null;
    let contextLostHandler: ((event: Event) => void) | null = null;

    let renderer: Three.WebGLRenderer | null = null;
    let scene: Three.Scene | null = null;
    let camera: Three.PerspectiveCamera | null = null;
    let globeGroup: Three.Group | null = null;
    let cloudMesh: Three.Mesh | null = null;
    let haloMesh: Three.Mesh | null = null;
    let arcGroup: Three.Group | null = null;
    let arcMaterial: Three.LineBasicMaterial | null = null;
    let earthMaterial: Three.ShaderMaterial | null = null;
    let cloudMaterial: Three.ShaderMaterial | null = null;
    let haloMaterial: Three.ShaderMaterial | null = null;
    let resizeObserver: ResizeObserver | null = null;

    const geometries: Three.BufferGeometry[] = [];
    const materials: Three.Material[] = [];
    const textures: Three.Texture[] = [];
    const curvePoints = 40;

    let markerVectors: Three.Vector3[] = [];
    let scratchWorld: Three.Vector3 | null = null;
    let scratchNormal: Three.Vector3 | null = null;
    let scratchToCam: Three.Vector3 | null = null;
    let scratchNdc: Three.Vector3 | null = null;

    const physics = physicsRef.current;
    physics.rotationX = clamp(initialFocus.lat * DEG2RAD, -MAX_TILT, MAX_TILT);
    physics.rotationY = -(Math.PI / 2 + initialFocus.lng * DEG2RAD);
    physics.velocityX = 0;
    physics.velocityY = 0;
    physics.dragging = false;
    physics.pointerId = null;
    physics.autoBlend = 0;
    physics.lastInteraction = -1e9;
    physics.dirty = true;
    physics.ready = false;

    const fitCamera = () => {
      if (!camera) return;
      const aspect = camera.aspect || 1;
      const tanV = Math.tan((camera.fov * Math.PI) / 360);
      const sinHalf = Math.sin(Math.atan(tanV * Math.min(1, aspect)));
      camera.position.set(0, 0, 1.36 / sinHalf);
      camera.updateProjectionMatrix();
      camera.updateMatrixWorld();
    };

    const applySize = () => {
      if (!renderer || !camera) return;
      const rect = container.getBoundingClientRect();
      const nextWidth = Math.round(rect.width);
      const nextHeight = Math.round(rect.height);
      if (nextWidth < 1 || nextHeight < 1) return;
      width = nextWidth;
      height = nextHeight;
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      renderer.setSize(width, height, false);
      camera.aspect = width / height;
      fitCamera();
      physics.dirty = true;
    };

    const updateMarkers = () => {
      const T = three;
      if (!T || !globeGroup || !camera) return;
      const elements = markerElsRef.current;
      const currentMarkers = markersRef.current;

      if (markerDirtyRef.current || markerVectors.length !== currentMarkers.length) {
        markerVectors = currentMarkers.map((marker) =>
          latLngToVector(T, marker.lat, marker.lng)
        );
        markerDirtyRef.current = false;
      }

      scratchWorld ??= new T.Vector3();
      scratchNormal ??= new T.Vector3();
      scratchToCam ??= new T.Vector3();
      scratchNdc ??= new T.Vector3();

      for (let index = 0; index < markerVectors.length; index += 1) {
        const element = elements[index];
        if (!element) continue;

        scratchWorld
          .copy(markerVectors[index])
          .applyMatrix4(globeGroup.matrixWorld);
        scratchNormal.copy(scratchWorld).normalize();
        scratchToCam.copy(camera.position).sub(scratchWorld).normalize();

        const facing = scratchNormal.dot(scratchToCam);
        const visible = facing > 0.1;
        const ndc = scratchNdc.copy(scratchWorld).project(camera);
        const x = (ndc.x * 0.5 + 0.5) * width;
        const y = (-ndc.y * 0.5 + 0.5) * height;

        element.style.transform = `translate3d(${Math.round(x - MARKER_OFFSET)}px, ${Math.round(y - MARKER_OFFSET)}px, 0)`;

        const wasVisible = element.dataset.visible === "true";
        if (visible !== wasVisible) {
          element.dataset.visible = String(visible);
          element.style.opacity = visible ? "1" : "0";
          element.style.pointerEvents = visible ? "auto" : "none";
          element.tabIndex = visible ? 0 : -1;
          element.setAttribute("aria-hidden", visible ? "false" : "true");
        }
      }
    };

    const renderFrame = () => {
      if (!renderer || !scene || !camera || !globeGroup) return;
      globeGroup.rotation.y = physics.rotationY;
      globeGroup.rotation.x = physics.rotationX;
      globeGroup.updateMatrixWorld(true);
      camera.updateMatrixWorld();
      renderer.render(scene, camera);
      updateMarkers();
    };

    const frame = (now: number) => {
      if (!running) return;
      rafId = window.requestAnimationFrame(frame);

      const dt = clamp((now - lastFrame) / 1000, 0.001, 0.05);
      lastFrame = now;

      let changed = physics.dirty;

      if (!physics.dragging) {
        if (
          !reducedRef.current &&
          (Math.abs(physics.velocityX) > 0.001 ||
            Math.abs(physics.velocityY) > 0.001)
        ) {
          physics.rotationY += physics.velocityY * dt;
          physics.rotationX = clamp(
            physics.rotationX + physics.velocityX * dt,
            -MAX_TILT,
            MAX_TILT
          );
          const friction = Math.exp(-dt * 2.7);
          physics.velocityY *= friction;
          physics.velocityX *= friction;
          changed = true;
        } else {
          physics.velocityX = 0;
          physics.velocityY = 0;
        }

        const speed = speedRef.current;
        const idle = now - physics.lastInteraction;
        const canAutoRotate =
          !reducedRef.current &&
          speed !== 0 &&
          idle > AUTO_RESUME_DELAY &&
          !hoverHoldRef.current &&
          !focusHoldRef.current;

        if (canAutoRotate) {
          physics.autoBlend = Math.min(1, physics.autoBlend + dt / 1.2);
          const delta = (speed * DEG2RAD) * physics.autoBlend * dt;
          physics.rotationY += delta;
          if (cloudMesh) cloudMesh.rotation.y += delta * 0.35;
          changed = true;
        } else {
          physics.autoBlend = 0;
        }
      }

      if (changed) {
        physics.dirty = false;
        renderFrame();
      }

      // Stop ticking once no automatic motion remains. Interactions and prop
      // changes call markDirty(), which restarts the loop when in view.
      const wantsAuto = !reducedRef.current && speedRef.current !== 0;
      const held = hoverHoldRef.current || focusHoldRef.current;
      const hasInertia =
        !physics.dragging &&
        (Math.abs(physics.velocityX) > 0.001 ||
          Math.abs(physics.velocityY) > 0.001);

      if (!hasInertia && (!wantsAuto || held)) {
        stopLoop();
      }
    };

    const startLoop = () => {
      if (running || cancelled || !physics.ready) return;
      running = true;
      lastFrame = performance.now();
      rafId = window.requestAnimationFrame(frame);
    };

    const stopLoop = () => {
      running = false;
      if (rafId) {
        window.cancelAnimationFrame(rafId);
        rafId = 0;
      }
    };

    const markDirty = () => {
      physics.dirty = true;
      if (!running && !cancelled && activeRef.current) startLoop();
    };

    const teardown = () => {
      stopLoop();
      resizeObserver?.disconnect();
      resizeObserver = null;
      if (contextLostHandler) {
        canvas.removeEventListener("webglcontextlost", contextLostHandler);
        contextLostHandler = null;
      }

      if (arcGroup) {
        arcGroup.children.forEach((child) => {
          const line = child as Three.Line;
          line.geometry?.dispose();
        });
        arcGroup.clear();
      }
      geometries.forEach((geometry) => geometry.dispose());
      geometries.length = 0;
      materials.forEach((material) => material.dispose());
      materials.length = 0;
      textures.forEach((texture) => texture.dispose());
      textures.length = 0;

      if (renderer) {
        renderer.dispose();
        renderer.forceContextLoss();
        renderer = null;
      }

      physics.ready = false;
      physics.dragging = false;
      physics.pointerId = null;
      worldRef.current = null;
      markerVectors = [];
      scratchWorld = null;
      scratchNormal = null;
      scratchToCam = null;
      scratchNdc = null;
      scene = null;
      camera = null;
      globeGroup = null;
      cloudMesh = null;
      haloMesh = null;
      arcGroup = null;
      arcMaterial = null;
      earthMaterial = null;
      cloudMaterial = null;
      haloMaterial = null;
    };

    const loadTexture = (
      threeModule: typeof import("three"),
      loader: Three.TextureLoader,
      url: string,
      srgb: boolean,
      maxAnisotropy: number
    ) =>
      new Promise<Three.Texture>((resolve, reject) => {
        loader.load(
          url,
          (texture) => {
            texture.colorSpace = srgb
              ? threeModule.SRGBColorSpace
              : threeModule.NoColorSpace;
            texture.anisotropy = maxAnisotropy;
            texture.wrapS = threeModule.RepeatWrapping;
            texture.minFilter = threeModule.LinearMipmapLinearFilter;
            texture.magFilter = threeModule.LinearFilter;
            texture.needsUpdate = true;
            textures.push(texture);
            if (cancelled || failed) {
              texture.dispose();
              return;
            }
            resolve(texture);
          },
          undefined,
          () => reject(new Error(`Failed to load globe texture: ${url}`))
        );
      });

    const init = async () => {
      try {
        const T = await import("three");
        three = T;
        if (cancelled) return;

        const context = canvas.getContext("webgl2", {
          alpha: true,
          antialias: true,
          powerPreference: "high-performance",
        });
        if (!context) return;
        if (cancelled) return;

        renderer = new T.WebGLRenderer({
          canvas,
          context,
          alpha: true,
          antialias: true,
          powerPreference: "high-performance",
        });
        renderer.setClearColor(0x000000, 0);
        renderer.outputColorSpace = T.SRGBColorSpace;
        renderer.toneMapping = T.NoToneMapping;

        scene = new T.Scene();
        camera = new T.PerspectiveCamera(32, 1, 0.1, 50);
        camera.position.set(0, 0, 5);
        camera.lookAt(0, 0, 0);

        const maxAnisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
        const loader = new T.TextureLoader();
        const base = textureBasePath.replace(/\/+$/, "");

        const [dayMap, nightMap, cloudMap, specularMap] = await Promise.all([
          loadTexture(T, loader, `${base}/earth-day.webp`, true, maxAnisotropy),
          loadTexture(T, loader, `${base}/earth-night.webp`, true, maxAnisotropy),
          loadTexture(T, loader, `${base}/earth-clouds.webp`, true, maxAnisotropy),
          loadTexture(
            T,
            loader,
            `${base}/earth-specular.webp`,
            false,
            maxAnisotropy
          ),
        ]);
        if (cancelled) return;

        globeGroup = new T.Group();
        (globeGroup as Three.Group).rotation.order = "YXZ";
        scene.add(globeGroup);

        const sphereGeometry = new T.SphereGeometry(1, 64, 48);
        geometries.push(sphereGeometry);

        earthMaterial = new T.ShaderMaterial({
          vertexShader: EARTH_VERTEX,
          fragmentShader: EARTH_FRAGMENT,
          uniforms: {
            uDay: { value: dayMap },
            uNight: { value: nightMap },
            uSpecular: { value: specularMap },
            uAtmosphere: { value: new T.Color("#93b8f5") },
            uAtmosphereStrength: { value: showAtmosphere ? 1 : 0 },
          },
        });
        materials.push(earthMaterial);

        const earthMesh = new T.Mesh(sphereGeometry, earthMaterial);
        globeGroup.add(earthMesh);

        const cloudGeometry = new T.SphereGeometry(1.006, 64, 48);
        geometries.push(cloudGeometry);
        cloudMaterial = new T.ShaderMaterial({
          vertexShader: EARTH_VERTEX,
          fragmentShader: CLOUD_FRAGMENT,
          transparent: true,
          depthWrite: false,
          uniforms: {
            uClouds: { value: cloudMap },
            uAtmosphere: { value: new T.Color("#93b8f5") },
            uAtmosphereStrength: { value: showAtmosphere ? 1 : 0 },
          },
        });
        materials.push(cloudMaterial);

        cloudMesh = new T.Mesh(cloudGeometry, cloudMaterial);
        cloudMesh.renderOrder = 1;
        globeGroup.add(cloudMesh);

        const haloGeometry = new T.PlaneGeometry(
          HALO_EXTENT * 2,
          HALO_EXTENT * 2
        );
        geometries.push(haloGeometry);
        haloMaterial = new T.ShaderMaterial({
          vertexShader: HALO_VERTEX,
          fragmentShader: HALO_FRAGMENT,
          transparent: true,
          premultipliedAlpha: true,
          depthWrite: false,
          blending: T.NormalBlending,
          uniforms: {
            uColor: { value: new T.Color("#93b8f5") },
            uStrength: { value: showAtmosphere ? 1 : 0 },
          },
        });
        materials.push(haloMaterial);

        haloMesh = new T.Mesh(haloGeometry, haloMaterial);
        haloMesh.position.z = -0.04;
        haloMesh.renderOrder = -1;
        haloMesh.visible = showAtmosphere;
        scene.add(haloMesh);

        arcGroup = new T.Group();
        globeGroup.add(arcGroup);

        arcMaterial = new T.LineBasicMaterial({
          color: new T.Color("#bfdbfe"),
          transparent: true,
          opacity: 0.78,
          depthWrite: false,
          blending: T.AdditiveBlending,
        });
        materials.push(arcMaterial);

        const buildArcs = (nextArcs: GlobeArc[]) => {
          if (!arcGroup || !arcMaterial) return;
          arcGroup.children.forEach((child) => {
            (child as Three.Line).geometry?.dispose();
          });
          arcGroup.clear();
          if (nextArcs.length === 0) return;

          const markerMap = new Map<string, [number, number]>();
          for (const marker of markersRef.current) {
            if (marker.id) markerMap.set(marker.id, [marker.lat, marker.lng]);
            markerMap.set(marker.label, [marker.lat, marker.lng]);
          }

          const resolve = (endpoint: string | [number, number]) => {
            if (typeof endpoint === "string") {
              return markerMap.get(endpoint) ?? null;
            }
            return endpoint;
          };

          for (const arc of nextArcs) {
            const from = resolve(arc.from);
            const to = resolve(arc.to);
            if (!from || !to) continue;

            const a = latLngToVector(T, from[0], from[1]);
            const b = latLngToVector(T, to[0], to[1]);
            const angle = a.angleTo(b);
            if (angle < 0.02) continue;

            const mid = a.clone().add(b);
            if (mid.lengthSq() < 1e-5) {
              mid.set(0, 1, 0);
            } else {
              mid.normalize();
            }
            mid.multiplyScalar(1.12 + angle * 0.24);

            const curve = new T.QuadraticBezierCurve3(a, mid, b);
            const points = curve.getPoints(curvePoints);
            const positions = new Float32Array(points.length * 3);
            points.forEach((point, index) => {
              positions[index * 3] = point.x;
              positions[index * 3 + 1] = point.y;
              positions[index * 3 + 2] = point.z;
            });

            const geometry = new T.BufferGeometry();
            geometry.setAttribute(
              "position",
              new T.BufferAttribute(positions, 3)
            );
            const line = new T.Line(geometry, arcMaterial);
            line.renderOrder = 2;
            arcGroup.add(line);
          }
        };

        const setTheme = () => {
          if (
            !earthMaterial ||
            !cloudMaterial ||
            !haloMaterial ||
            !arcMaterial
          ) {
            return;
          }
          const atmosphere = new T.Color(
            readCssVariable("--globe-atmosphere", "#93b8f5")
          );
          const arcColor = new T.Color(
            readCssVariable("--globe-arc", "#bfdbfe")
          );
          earthMaterial.uniforms.uAtmosphere.value.copy(atmosphere);
          cloudMaterial.uniforms.uAtmosphere.value.copy(atmosphere);
          haloMaterial.uniforms.uColor.value.copy(atmosphere);
          arcMaterial.color.copy(arcColor);
          markDirty();
        };

        const setShowAtmosphere = (show: boolean) => {
          if (haloMesh) haloMesh.visible = show;
          if (earthMaterial) {
            earthMaterial.uniforms.uAtmosphereStrength.value = show ? 1 : 0;
          }
          if (cloudMaterial) {
            cloudMaterial.uniforms.uAtmosphereStrength.value = show ? 1 : 0;
          }
          if (haloMaterial) {
            haloMaterial.uniforms.uStrength.value = show ? 1 : 0;
          }
          markDirty();
        };

        const api: WorldApi = {
          setArcs: buildArcs,
          setTheme,
          setShowAtmosphere,
          setActive: (nextActive) => {
            if (nextActive) {
              if (physics.ready) startLoop();
            } else {
              stopLoop();
            }
          },
          markDirty,
        };
        worldRef.current = api;

        physics.dirty = true;
        resizeObserver = new ResizeObserver(applySize);
        resizeObserver.observe(container);
        applySize();

        contextLostHandler = (event: Event) => {
          event.preventDefault();
          if (cancelled) return;
          stopLoop();
          markerElsRef.current.forEach((element) => {
            if (element) hideMarker(element);
          });
          setReady(false);
          onReadyChangeRef.current(false);
        };
        canvas.addEventListener("webglcontextlost", contextLostHandler);

        buildArcs(arcsRef.current);
        setTheme();
        setShowAtmosphere(showAtmosphere);

        physics.ready = true;
        if (activeRef.current) startLoop();
        renderFrame();
        setReady(true);
        onReadyChangeRef.current(true);
      } catch {
        failed = true;
        if (!cancelled) {
          teardown();
          setReady(false);
        }
      }
    };

    init();

    return () => {
      cancelled = true;
      stopLoop();
      teardown();
    };
    // The WebGL world is initialized once per texture base path. Other props
    // are read through refs and applied imperatively so the scene never resets.
  }, [textureBasePath]);

  /* Pause the render loop whenever offscreen or the tab is hidden. */
  React.useEffect(() => {
    activeRef.current = active;
    worldRef.current?.setActive(active);
  }, [active]);

  const handlePointerDown = (event: React.PointerEvent<HTMLDivElement>) => {
    if (event.pointerType === "mouse" && event.button !== 0) return;
    if (event.isPrimary === false) return;

    const physics = physicsRef.current;
    if (physics.dragging) return;

    physics.dragging = true;
    physics.pointerId = event.pointerId;
    physics.lastX = event.clientX;
    physics.lastY = event.clientY;
    physics.lastMoveTime = performance.now();
    physics.lastInteraction = performance.now();
    physics.velocityX = 0;
    physics.velocityY = 0;
    physics.autoBlend = 0;

    try {
      event.currentTarget.setPointerCapture(event.pointerId);
    } catch {
      /* Pointer capture can fail when the pointer is already released. */
    }

    setIsDragging(true);
    worldRef.current?.markDirty();
  };

  const handlePointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
    const physics = physicsRef.current;
    if (!physics.dragging || physics.pointerId !== event.pointerId) return;

    const now = performance.now();
    const dx = event.clientX - physics.lastX;
    const dy = event.clientY - physics.lastY;
    const elapsed = Math.max(0.008, (now - physics.lastMoveTime) / 1000);

    const deltaY = dx * DRAG_SPEED_Y;
    const deltaX = dy * DRAG_SPEED_X;

    physics.rotationY += deltaY;
    physics.rotationX = clamp(
      physics.rotationX + deltaX,
      -MAX_TILT,
      MAX_TILT
    );
    physics.lastX = event.clientX;
    physics.lastY = event.clientY;
    physics.lastMoveTime = now;
    physics.lastInteraction = now;

    if (elapsed < 0.2) {
      physics.velocityY = lerp(
        physics.velocityY,
        clamp(deltaY / elapsed, -7, 7),
        0.42
      );
      physics.velocityX = lerp(
        physics.velocityX,
        clamp(deltaX / elapsed, -4.5, 4.5),
        0.42
      );
    } else {
      physics.velocityY = 0;
      physics.velocityX = 0;
    }

    physics.dirty = true;
    worldRef.current?.markDirty();
  };

  const endDrag = (event: React.PointerEvent<HTMLDivElement>) => {
    const physics = physicsRef.current;
    if (!physics.dragging || physics.pointerId !== event.pointerId) return;

    const now = performance.now();
    physics.dragging = false;
    physics.pointerId = null;
    physics.lastInteraction = now;

    if (reducedRef.current || now - physics.lastMoveTime > 120) {
      physics.velocityX = 0;
      physics.velocityY = 0;
    }

    try {
      if (event.currentTarget.hasPointerCapture(event.pointerId)) {
        event.currentTarget.releasePointerCapture(event.pointerId);
      }
    } catch {
      /* Ignore capture release failures on lost pointers. */
    }

    setIsDragging(false);
    worldRef.current?.markDirty();
  };

  return (
    <div
      ref={containerRef}
      className="absolute inset-0 z-0 touch-pan-y select-none overflow-hidden"
      style={{ cursor: isDragging ? "grabbing" : "grab" }}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={endDrag}
      onPointerCancel={endDrag}
      onLostPointerCapture={endDrag}
    >
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className={cn(
          "pointer-events-none absolute inset-0 z-0 h-full w-full transition-opacity duration-500 motion-reduce:transition-none",
          ready ? "opacity-100" : "opacity-0"
        )}
      />

      <div
        className="pointer-events-none absolute inset-0 z-10"
        onFocusCapture={() => {
          focusHoldRef.current = true;
          worldRef.current?.markDirty();
        }}
        onBlurCapture={(event) => {
          if (!event.currentTarget.contains(event.relatedTarget as Node | null)) {
            focusHoldRef.current = false;
            worldRef.current?.markDirty();
          }
        }}
      >
        {markers.map((marker, index) => {
          const label = marker.description
            ? `${marker.label}, ${marker.description}`
            : marker.label;

          const content = (
            <>
              <span
                aria-hidden="true"
                className="relative flex h-2.5 w-2.5 items-center justify-center rounded-full bg-[var(--globe-marker)] shadow-[0_0_0_3px_color-mix(in_srgb,var(--globe-marker)_24%,transparent)] transition-transform duration-200 group-hover:scale-125 group-focus-visible:scale-125 motion-reduce:transition-none"
              >
                <span className="absolute h-1 w-1 rounded-full bg-[var(--globe-ocean)]" />
              </span>
              <span className="pointer-events-none absolute left-[calc(100%-2px)] top-1/2 -translate-y-1/2 whitespace-nowrap rounded-[var(--radius-sm)] border border-[var(--line)] bg-[var(--surface)] px-2 py-0.5 text-[11px] font-medium leading-4 tracking-[-0.01em] text-[var(--foreground)] shadow-sm">
                {marker.label}
              </span>
              {marker.description ? (
                <span className="pointer-events-none absolute bottom-[calc(100%+10px)] left-1/2 z-20 block w-max max-w-[220px] -translate-x-1/2 translate-y-1 rounded-[var(--radius-md)] border border-[var(--line)] bg-[var(--surface)] px-2.5 py-2 text-left opacity-0 shadow-md transition-[opacity,transform] duration-150 group-hover:translate-y-0 group-hover:opacity-100 group-focus-visible:translate-y-0 group-focus-visible:opacity-100 motion-reduce:transition-none">
                  <span className="block text-[11px] font-medium leading-4 text-[var(--foreground)]">
                    {marker.label}
                  </span>
                  <span className="mt-0.5 block text-[11px] leading-4 text-[var(--muted)]">
                    {marker.description}
                  </span>
                </span>
              ) : null}
            </>
          );

          const sharedProps = {
            "aria-label": label,
            "aria-hidden": "true" as const,
            "data-visible": "false",
            tabIndex: -1,
            onPointerDown: (event: React.PointerEvent) => {
              event.stopPropagation();
            },
            onPointerEnter: () => {
              hoverHoldRef.current = true;
            },
            onPointerLeave: () => {
              hoverHoldRef.current = false;
              worldRef.current?.markDirty();
            },
            onClick: () => {
              onMarkerClick?.(marker);
            },
            className:
              "group absolute left-0 top-0 flex h-5 w-5 cursor-pointer items-center justify-center rounded-full opacity-0 outline-none transition-opacity duration-200 focus-visible:ring-2 focus-visible:ring-[var(--globe-arc)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--background)] motion-reduce:transition-none",
            style: {
              opacity: 0,
              pointerEvents: "none" as const,
              willChange: "transform",
            },
          };

          if (marker.href) {
            return (
              <a
                key={marker.id ?? `${marker.label}-${index}`}
                ref={(node) => {
                  markerElsRef.current[index] = node;
                }}
                href={marker.href}
                draggable={false}
                {...sharedProps}
              >
                {content}
              </a>
            );
          }

          return (
            <button
              key={marker.id ?? `${marker.label}-${index}`}
              ref={(node) => {
                markerElsRef.current[index] = node;
              }}
              type="button"
              {...sharedProps}
            >
              {content}
            </button>
          );
        })}
      </div>
    </div>
  );
}

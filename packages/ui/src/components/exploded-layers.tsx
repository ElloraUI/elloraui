"use client";

import * as React from "react";
import { Pin, RotateCcw } from "lucide-react";

import { useControllableState } from "../lib/a11y";
import { cn } from "../lib/cn";
import { focusRing, focusRingInset } from "../lib/focus-ring";
import { usePrefersReducedMotion } from "../lib/motion";
import { clamp, lerp, stepSpring, type SpringState } from "../lib/motion-engine";
import { useInViewPause } from "../lib/spatial";

/**
 * ExplodedLayers — an isometric stack of interface layers that fans apart on
 * hover, focus or tap.
 *
 * Each layer is a real DOM face positioned along Z inside a CSS `preserve-3d`
 * scene, so default mini product faces or your own content stay crisp and
 * theme-aware. A critically damped spring drives the explode progress and the
 * limited orbit angles from refs; autoplay, focus and visibility states pause
 * it, and reduced motion snaps between collapsed and exploded states with no
 * animation.
 */

export interface ExplodedLayer {
  /** Stable identifier for the layer. */
  id: string;
  /** Short layer name shown in the callout rail and accessible labels. */
  label: string;
  /** Optional supporting sentence shown for the active layer. */
  description?: string;
  /** Optional short category or metric shown beside the label. */
  meta?: string;
  /** Optional custom face content. Omit to use a built-in mini product face. */
  content?: React.ReactNode;
}

export interface ExplodedLayersProps
  extends Omit<React.HTMLAttributes<HTMLDivElement>, "children"> {
  /** Layers ordered from the base of the stack to the top. */
  layers: ExplodedLayer[];
  /** Distance in pixels between exploded layers, clamped to 16–96. Defaults to 46. */
  spacing?: number;
  /** Base in-plane rotation in degrees, clamped to -180–180. Defaults to -32. */
  rotation?: number;
  /** Base X-axis tilt in degrees, clamped to 18–72. Defaults to 54. */
  tilt?: number;
  /** Controlled pinned exploded state. Omit for uncontrolled state. */
  open?: boolean;
  /** Initial exploded state when uncontrolled. Defaults to false. */
  defaultOpen?: boolean;
  /** Called when the pinned exploded state would change. */
  onOpenChange?: (open: boolean) => void;
  /** Controlled active layer index. Omit for uncontrolled state. */
  activeIndex?: number;
  /** Initial active layer index when uncontrolled. Defaults to 0. */
  defaultActiveIndex?: number;
  /** Called when the active layer index changes. */
  onActiveIndexChange?: (index: number) => void;
  /** Cycle through layers while visible, idle and not hovered or focused. Defaults to false. */
  autoPlay?: boolean;
  /** Autoplay interval in milliseconds, clamped to 1200–12000. Defaults to 3200. */
  autoPlayInterval?: number;
  /** Accessible name for the region. Defaults to "Exploded layer stack". */
  ariaLabel?: string;
  /** Additional classes merged onto the root element with `cn`. */
  className?: string;
}

const EXPLODE_SPRING = { stiffness: 200, damping: 26 } as const;
const ORBIT_SPRING = { stiffness: 220, damping: 28 } as const;
const COLLAPSED_GAP = 4;
const ORBIT_YAW_LIMIT = 26;
const ORBIT_PITCH_LIMIT = 14;
const YAW_SENSITIVITY = 0.3;
const PITCH_SENSITIVITY = 0.22;
const INTERACTIVE_SELECTOR =
  'a, button, input, textarea, select, label, [contenteditable="true"], [role="button"]';

function finiteOr(value: number, fallback: number): number {
  return Number.isFinite(value) ? value : fallback;
}

function wrapIndex(value: number, count: number): number {
  if (count <= 0) return 0;
  const rounded = Number.isFinite(value) ? Math.round(value) : 0;
  return ((rounded % count) + count) % count;
}

function round(value: number, digits: number): number {
  const factor = 10 ** digits;
  return Math.round(value * factor) / factor;
}

interface VisualGeometry {
  count: number;
  active: number;
  spacing: number;
  rotation: number;
  tilt: number;
}

interface VisualState {
  sceneTransform: string;
  layerZ: number[];
}

function getLayerZ(
  index: number,
  count: number,
  active: number,
  spacing: number,
  progress: number
): number {
  // Keep the active layer at the front/top of the deck at every progress
  // value; the remaining layers preserve their logical order behind it.
  const slot =
    index === active
      ? count - 1
      : index < active
        ? index
        : Math.max(0, index - 1);
  return lerp(slot * COLLAPSED_GAP, slot * spacing, progress);
}

function computeVisuals(
  geometry: VisualGeometry,
  progress: number,
  yaw: number,
  pitch: number
): VisualState {
  const { count, active, spacing, rotation, tilt } = geometry;
  const tiltEffective = clamp(tilt + pitch, 8, 76);
  const layerZ: number[] = [];
  let minZ = 0;
  let maxZ = 0;

  for (let index = 0; index < count; index += 1) {
    const z = getLayerZ(index, count, active, spacing, progress);
    layerZ.push(z);
    if (index === 0) {
      minZ = z;
      maxZ = z;
    } else {
      minZ = Math.min(minZ, z);
      maxZ = Math.max(maxZ, z);
    }
  }

  const midZ = count > 0 ? (minZ + maxZ) / 2 : 0;
  const screenOffset =
    midZ * Math.sin((tiltEffective * Math.PI) / 180);

  return {
    sceneTransform: `translate3d(0, ${round(screenOffset, 3)}px, 0) rotateX(${round(
      tiltEffective,
      3
    )}deg) rotateZ(${round(rotation + yaw, 3)}deg)`,
    layerZ: layerZ.map((z) => round(z, 3)),
  };
}

function DefaultLayerFace({ variant }: { variant: number }) {
  if (variant === 1) {
    return (
      <div className="flex h-full w-full flex-col justify-between p-2.5">
        <div className="flex items-center justify-between gap-2">
          <span className="text-[8px] font-medium uppercase tracking-[0.18em] text-faint">
            Components
          </span>
          <span className="rounded-full border border-line px-1.5 py-px text-[8px] font-medium text-muted">
            24
          </span>
        </div>

        <div className="grid grid-cols-3 gap-1.5">
          <div className="flex h-7 items-center justify-center rounded-[5px] border border-line bg-soft/60">
            <div className="w-8 space-y-1">
              <span className="block h-1 w-full rounded-full bg-foreground/80" />
              <span className="block h-1 w-2/3 rounded-full bg-line-strong" />
            </div>
          </div>
          <div className="flex h-7 items-center justify-center rounded-[5px] border border-line bg-soft/60">
            <span className="block h-2.5 w-8 rounded-full bg-foreground" />
          </div>
          <div className="flex h-7 items-center justify-center rounded-[5px] border border-line bg-soft/60">
            <span className="flex h-3 w-6 items-center justify-end rounded-full bg-foreground p-0.5">
              <span className="block size-2 rounded-full bg-surface" />
            </span>
          </div>
          <div className="flex h-7 items-center rounded-[5px] border border-line bg-surface px-1.5">
            <span className="flex h-3.5 w-full items-center rounded-[3px] border border-line px-1">
              <span className="block h-1 w-3 rounded-full bg-line-strong" />
            </span>
          </div>
          <div className="flex h-7 items-center justify-center rounded-[5px] border border-line bg-soft/60">
            <span className="flex items-center gap-1">
              <span className="block size-3 rounded-full bg-line-strong" />
              <span className="block h-1 w-4 rounded-full bg-faint" />
            </span>
          </div>
          <div className="flex h-7 items-center justify-center gap-1 rounded-[5px] border border-line bg-soft/60">
            <span className="block size-1.5 rounded-full bg-foreground" />
            <span className="block size-1.5 rounded-full bg-muted" />
            <span className="block size-1.5 rounded-full bg-line-strong" />
          </div>
        </div>

        <div className="flex items-center justify-between text-[8px] text-muted">
          <span>Buttons · Inputs · Toggles</span>
          <span className="font-mono text-faint">v0.3</span>
        </div>
      </div>
    );
  }

  if (variant === 2) {
    return (
      <div className="flex h-full w-full flex-col justify-between p-2.5">
        <div className="flex items-center justify-between gap-2">
          <span className="text-[8px] font-medium uppercase tracking-[0.18em] text-faint">
            Foundations
          </span>
          <span className="font-mono text-[8px] text-faint">4 px grid</span>
        </div>

        <div className="flex items-center justify-between gap-4">
          <span className="text-[32px] font-medium leading-none tracking-[-0.05em] text-foreground">
            Aa
          </span>
          <div className="grid flex-1 grid-cols-4 gap-1.5">
            <div className="flex flex-col gap-1">
              <span className="block h-8 rounded-[5px] bg-foreground" />
              <span className="font-mono text-[7px] leading-none text-faint">
                900
              </span>
            </div>
            <div className="flex flex-col gap-1">
              <span className="block h-8 rounded-[5px] bg-muted" />
              <span className="font-mono text-[7px] leading-none text-faint">
                600
              </span>
            </div>
            <div className="flex flex-col gap-1">
              <span className="block h-8 rounded-[5px] bg-line-strong" />
              <span className="font-mono text-[7px] leading-none text-faint">
                300
              </span>
            </div>
            <div className="flex flex-col gap-1">
              <span className="block h-8 rounded-[5px] border border-line bg-soft" />
              <span className="font-mono text-[7px] leading-none text-faint">
                100
              </span>
            </div>
          </div>
        </div>

        <div className="flex items-center justify-between gap-2 border-t border-line pt-2">
          <div className="flex items-center gap-1">
            {[4, 6, 8, 10, 12].map((width) => (
              <span
                key={width}
                className="block h-1 rounded-[1px] bg-line-strong"
                style={{ width: `${width}px` }}
              />
            ))}
          </div>
          <span className="font-mono text-[8px] text-faint">
            Type · Color · Space
          </span>
        </div>
      </div>
    );
  }

  if (variant === 3) {
    const rows = [
      { name: "Frankfurt", requests: "684k", status: "ok" },
      { name: "Ashburn", requests: "512k", status: "ok" },
      { name: "Singapore", requests: "326k", status: "ok" },
    ];

    return (
      <div className="flex h-full w-full flex-col justify-between p-2.5">
        <div className="flex items-center justify-between gap-2">
          <span className="text-[8px] font-medium uppercase tracking-[0.18em] text-faint">
            Edge requests
          </span>
          <span className="font-mono text-[8px] text-faint">7 days</span>
        </div>

        <div className="space-y-1.5">
          <div className="grid grid-cols-[1fr_auto_auto] gap-2 border-b border-line pb-1 text-[7px] font-medium uppercase tracking-[0.14em] text-faint">
            <span>Region</span>
            <span>Req</span>
            <span>Status</span>
          </div>
          {rows.map((row) => (
            <div
              key={row.name}
              className="grid grid-cols-[1fr_auto_auto] items-center gap-2 text-[9px]"
            >
              <span className="flex min-w-0 items-center gap-1.5 text-foreground">
                <span className="block size-1.5 shrink-0 rounded-full bg-foreground/70" />
                <span className="truncate">{row.name}</span>
              </span>
              <span className="font-mono text-[8px] text-muted">
                {row.requests}
              </span>
              <span className="rounded-full border border-line px-1 py-px text-[7px] leading-none text-muted">
                {row.status}
              </span>
            </div>
          ))}
        </div>

        <div className="flex items-center justify-between border-t border-line pt-2 text-[9px]">
          <span className="text-muted">Total requests</span>
          <span className="font-medium text-foreground">1.84M</span>
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-full w-full flex-col justify-between p-2.5">
      <div className="flex items-center justify-between gap-2">
        <span className="text-[8px] font-medium uppercase tracking-[0.18em] text-faint">
          Deploy preview
        </span>
        <span className="rounded-full border border-line px-1.5 py-px text-[8px] font-medium text-muted">
          Ready
        </span>
      </div>

      <div className="flex items-end justify-between gap-3">
        <div>
          <p className="text-[27px] font-medium leading-none tracking-[-0.045em] text-foreground">
            99.98%
          </p>
          <p className="mt-1.5 text-[9px] text-muted">30-day uptime</p>
        </div>
        <div className="flex h-10 max-w-[84px] min-w-0 flex-1 items-end justify-end gap-1">
          {[34, 52, 44, 66, 58, 78, 72, 92, 84, 100].map((height, bar) => (
            <span
              key={bar}
              className={cn(
                "block min-w-0 flex-1 rounded-t-[1px]",
                bar === 9 ? "bg-foreground" : "bg-line-strong"
              )}
              style={{ height: `${height}%` }}
            />
          ))}
        </div>
      </div>

      <div className="flex items-center justify-between border-t border-line pt-2 text-[9px] text-muted">
        <span>12 regions · 4 checks</span>
        <span className="font-mono text-[8px] text-faint">42 ms p95</span>
      </div>
    </div>
  );
}

interface OrbitDragState {
  pointerId: number;
  pointerType: string;
  startX: number;
  startY: number;
  startYaw: number;
  startPitch: number;
  moved: boolean;
}

function releasePointerCapture(element: Element, pointerId: number) {
  const target = element as Element & {
    hasPointerCapture?: (id: number) => boolean;
    releasePointerCapture?: (id: number) => void;
  };
  try {
    if (target.hasPointerCapture?.(pointerId) && target.releasePointerCapture) {
      target.releasePointerCapture(pointerId);
    }
  } catch {
    // Synthetic or detached pointers may not support capture.
  }
}

export const ExplodedLayers = React.forwardRef<
  HTMLDivElement,
  ExplodedLayersProps
>(function ExplodedLayers(
  {
    layers,
    spacing = 46,
    rotation = -32,
    tilt = 54,
    open,
    defaultOpen = false,
    onOpenChange,
    activeIndex,
    defaultActiveIndex = 0,
    onActiveIndexChange,
    autoPlay = false,
    autoPlayInterval = 3200,
    ariaLabel = "Exploded layer stack",
    className,
    onPointerEnter,
    onPointerLeave,
    onPointerDownCapture,
    onFocus,
    onBlur,
    onKeyDown,
    ...props
  },
  ref
) {
  const reducedMotion = usePrefersReducedMotion();
  const count = layers.length;

  const [openState, setOpenState] = useControllableState<boolean>({
    value: open,
    defaultValue: defaultOpen,
    onChange: onOpenChange,
    name: "ExplodedLayers",
  });
  const [rawActiveIndex, setRawActiveIndex] =
    useControllableState<number>({
      value: activeIndex,
      defaultValue: defaultActiveIndex,
      onChange: onActiveIndexChange,
      name: "ExplodedLayers",
    });

  const active = count > 0 ? wrapIndex(rawActiveIndex, count) : 0;
  const activeLayer = count > 0 ? layers[active] : undefined;

  const safeSpacing = clamp(finiteOr(spacing, 46), 16, 96);
  const safeRotation = clamp(finiteOr(rotation, -32), -180, 180);
  const safeTilt = clamp(finiteOr(tilt, 54), 18, 72);
  const interval = clamp(finiteOr(autoPlayInterval, 3200), 1200, 12000);

  const rootRef = React.useRef<HTMLDivElement | null>(null);
  const sceneRef = React.useRef<HTMLDivElement | null>(null);
  const layerRefs = React.useRef<Array<HTMLDivElement | null>>([]);
  const railRefs = React.useRef<Array<HTMLButtonElement | null>>([]);
  const stageId = React.useId();
  const hintId = `${stageId}-instructions`;

  const inView = useInViewPause(rootRef);

  const [hovered, setHovered] = React.useState(false);
  const [focused, setFocused] = React.useState(false);
  const [keyboardFocused, setKeyboardFocused] = React.useState(false);
  const [dragging, setDragging] = React.useState(false);
  const [orbitMoved, setOrbitMoved] = React.useState(false);
  const modalityRef = React.useRef<"pointer" | "keyboard">("keyboard");

  const ambientOpen = autoPlay && !reducedMotion;
  const exploded =
    openState || hovered || keyboardFocused || dragging || ambientOpen;

  const initialExploded = Boolean(open ?? defaultOpen) || ambientOpen;

  const explodeSpringRef = React.useRef<SpringState>({
    value: initialExploded ? 1 : 0,
    velocity: 0,
  });
  const explodeTargetRef = React.useRef(initialExploded ? 1 : 0);
  const yawSpringRef = React.useRef<SpringState>({ value: 0, velocity: 0 });
  const pitchSpringRef = React.useRef<SpringState>({ value: 0, velocity: 0 });
  const yawTargetRef = React.useRef(0);
  const pitchTargetRef = React.useRef(0);
  const activeIndexRef = React.useRef(active);
  const reducedRef = React.useRef(reducedMotion);
  const geometryRef = React.useRef<VisualGeometry>({
    count,
    active,
    spacing: safeSpacing,
    rotation: safeRotation,
    tilt: safeTilt,
  });
  const rafRef = React.useRef<number | null>(null);
  const lastFrameRef = React.useRef(0);
  const orbitDragRef = React.useRef<OrbitDragState | null>(null);
  const suppressClickRef = React.useRef(false);
  const clickResetTimerRef = React.useRef<number | null>(null);
  const orbitMovedRef = React.useRef(false);

  const mergedRef = React.useCallback(
    (node: HTMLDivElement | null) => {
      rootRef.current = node;
      if (typeof ref === "function") ref(node);
      else if (ref) {
        (ref as React.MutableRefObject<HTMLDivElement | null>).current = node;
      }
    },
    [ref]
  );

  function setWillChange(value: string) {
    if (sceneRef.current) sceneRef.current.style.willChange = value;
    for (const layerNode of layerRefs.current) {
      if (layerNode) layerNode.style.willChange = value;
    }
  }

  function cancelFrame() {
    if (rafRef.current !== null) {
      window.cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
  }

  function stopLoop() {
    cancelFrame();
    setWillChange("");
  }

  function applyVisuals() {
    const scene = sceneRef.current;
    if (!scene) return;

    const geometry = geometryRef.current;
    const reduced = reducedRef.current;
    const progress = reduced
      ? explodeTargetRef.current
      : explodeSpringRef.current.value;
    const yaw = reduced ? 0 : yawSpringRef.current.value;
    const pitch = reduced ? 0 : pitchSpringRef.current.value;
    const visuals = computeVisuals(
      { ...geometry, active: activeIndexRef.current },
      progress,
      yaw,
      pitch
    );

    scene.style.transform = visuals.sceneTransform;
    for (let index = 0; index < layerRefs.current.length; index += 1) {
      const layerNode = layerRefs.current[index];
      if (!layerNode) continue;
      const z = visuals.layerZ[index] ?? 0;
      layerNode.style.transform = `translate(-50%, -50%) translateZ(${z}px)`;
    }
  }

  function frame(now: number) {
    rafRef.current = null;

    if (reducedRef.current) {
      stopLoop();
      return;
    }

    const deltaSeconds = clamp((now - lastFrameRef.current) / 1000, 0.001, 0.05);
    lastFrameRef.current = now;

    const explodeMoving = stepSpring(
      explodeSpringRef.current,
      explodeTargetRef.current,
      deltaSeconds,
      EXPLODE_SPRING
    );
    const yawMoving = stepSpring(
      yawSpringRef.current,
      yawTargetRef.current,
      deltaSeconds,
      ORBIT_SPRING
    );
    const pitchMoving = stepSpring(
      pitchSpringRef.current,
      pitchTargetRef.current,
      deltaSeconds,
      ORBIT_SPRING
    );

    applyVisuals();

    if (explodeMoving || yawMoving || pitchMoving) {
      rafRef.current = window.requestAnimationFrame(frame);
    } else {
      explodeSpringRef.current.value = explodeTargetRef.current;
      explodeSpringRef.current.velocity = 0;
      yawSpringRef.current.value = yawTargetRef.current;
      yawSpringRef.current.velocity = 0;
      pitchSpringRef.current.value = pitchTargetRef.current;
      pitchSpringRef.current.velocity = 0;
      applyVisuals();
      setWillChange("");
    }
  }

  function startLoop() {
    if (reducedRef.current) return;

    if (
      typeof window === "undefined" ||
      typeof window.requestAnimationFrame !== "function"
    ) {
      explodeSpringRef.current.value = explodeTargetRef.current;
      explodeSpringRef.current.velocity = 0;
      yawSpringRef.current.value = yawTargetRef.current;
      yawSpringRef.current.velocity = 0;
      pitchSpringRef.current.value = pitchTargetRef.current;
      pitchSpringRef.current.velocity = 0;
      applyVisuals();
      return;
    }

    if (rafRef.current !== null) return;

    setWillChange("transform");
    lastFrameRef.current = performance.now();
    rafRef.current = window.requestAnimationFrame(frame);
  }

  function clearClickTimer() {
    if (clickResetTimerRef.current !== null) {
      window.clearTimeout(clickResetTimerRef.current);
      clickResetTimerRef.current = null;
    }
  }

  function scheduleClickReset() {
    clearClickTimer();
    clickResetTimerRef.current = window.setTimeout(() => {
      suppressClickRef.current = false;
      clickResetTimerRef.current = null;
    }, 0);
  }

  function resetView() {
    yawTargetRef.current = 0;
    pitchTargetRef.current = 0;
    orbitDragRef.current = null;
    setDragging(false);
    if (orbitMovedRef.current) {
      orbitMovedRef.current = false;
      setOrbitMoved(false);
    }

    if (reducedRef.current) {
      stopLoop();
      yawSpringRef.current = { value: 0, velocity: 0 };
      pitchSpringRef.current = { value: 0, velocity: 0 };
      applyVisuals();
      return;
    }

    if (
      Math.abs(yawSpringRef.current.value) < 0.001 &&
      Math.abs(yawSpringRef.current.velocity) < 0.001 &&
      Math.abs(pitchSpringRef.current.value) < 0.001 &&
      Math.abs(pitchSpringRef.current.velocity) < 0.001
    ) {
      applyVisuals();
      return;
    }

    startLoop();
  }

  function selectLayer(index: number, focusRail = false) {
    if (count <= 0) return;
    const next = wrapIndex(index, count);
    if (next !== active) setRawActiveIndex(next);
    if (!openState) setOpenState(true);
    if (focusRail) {
      const button = railRefs.current[next];
      if (button) button.focus({ preventScroll: true });
    }
  }

  React.useLayoutEffect(() => {
    geometryRef.current = {
      count,
      active,
      spacing: safeSpacing,
      rotation: safeRotation,
      tilt: safeTilt,
    };
    activeIndexRef.current = active;
    reducedRef.current = reducedMotion;

    const target = exploded ? 1 : 0;
    explodeTargetRef.current = target;

    if (count <= 0) {
      stopLoop();
      return;
    }

    if (reducedMotion) {
      stopLoop();
      explodeSpringRef.current.value = target;
      explodeSpringRef.current.velocity = 0;

      if (
        yawSpringRef.current.value !== 0 ||
        yawSpringRef.current.velocity !== 0 ||
        pitchSpringRef.current.value !== 0 ||
        pitchSpringRef.current.velocity !== 0 ||
        yawTargetRef.current !== 0 ||
        pitchTargetRef.current !== 0
      ) {
        yawSpringRef.current = { value: 0, velocity: 0 };
        pitchSpringRef.current = { value: 0, velocity: 0 };
        yawTargetRef.current = 0;
        pitchTargetRef.current = 0;
        orbitDragRef.current = null;
        if (orbitMovedRef.current) {
          orbitMovedRef.current = false;
          setOrbitMoved(false);
        }
      }

      applyVisuals();
      return;
    }

    const settled =
      Math.abs(explodeSpringRef.current.value - target) < 0.0005 &&
      Math.abs(explodeSpringRef.current.velocity) < 0.01;

    if (settled) {
      explodeSpringRef.current.value = target;
      explodeSpringRef.current.velocity = 0;
      applyVisuals();
    } else {
      startLoop();
    }
  }, [
    exploded,
    reducedMotion,
    active,
    count,
    safeSpacing,
    safeRotation,
    safeTilt,
  ]);

  React.useEffect(
    () => () => {
      cancelFrame();
      clearClickTimer();
    },
    []
  );

  React.useEffect(() => {
    if (
      !autoPlay ||
      reducedMotion ||
      count <= 1 ||
      !inView ||
      hovered ||
      focused ||
      dragging
    ) {
      return;
    }

    const timer = window.setInterval(() => {
      const next = (activeIndexRef.current + 1) % count;
      setRawActiveIndex(next);
    }, interval);

    return () => window.clearInterval(timer);
  }, [
    autoPlay,
    reducedMotion,
    count,
    inView,
    hovered,
    focused,
    dragging,
    interval,
    setRawActiveIndex,
  ]);

  function handlePointerEnter(event: React.PointerEvent<HTMLDivElement>) {
    onPointerEnter?.(event);
    if (event.pointerType !== "touch") setHovered(true);
  }

  function handlePointerLeave(event: React.PointerEvent<HTMLDivElement>) {
    onPointerLeave?.(event);
    if (event.pointerType !== "touch") setHovered(false);
  }

  function handlePointerDownCapture(event: React.PointerEvent<HTMLDivElement>) {
    onPointerDownCapture?.(event);
    modalityRef.current = "pointer";
    setKeyboardFocused(false);
  }

  function handleFocus(event: React.FocusEvent<HTMLDivElement>) {
    onFocus?.(event);
    setFocused(true);
    if (modalityRef.current === "keyboard") setKeyboardFocused(true);
  }

  function handleBlur(event: React.FocusEvent<HTMLDivElement>) {
    onBlur?.(event);
    const related = event.relatedTarget as Node | null;
    if (!related || !event.currentTarget.contains(related)) {
      setFocused(false);
      setKeyboardFocused(false);
    }
  }

  function nudgeOrbit(deltaYaw: number, deltaPitch: number): boolean {
    if (reducedRef.current) return false;

    yawTargetRef.current = clamp(
      yawTargetRef.current + deltaYaw,
      -ORBIT_YAW_LIMIT,
      ORBIT_YAW_LIMIT
    );
    pitchTargetRef.current = clamp(
      pitchTargetRef.current + deltaPitch,
      -ORBIT_PITCH_LIMIT,
      ORBIT_PITCH_LIMIT
    );

    if (!orbitMovedRef.current) {
      orbitMovedRef.current = true;
      setOrbitMoved(true);
    }

    startLoop();
    return true;
  }

  function handleKeyDown(event: React.KeyboardEvent<HTMLDivElement>) {
    onKeyDown?.(event);
    modalityRef.current = "keyboard";
    setKeyboardFocused(true);
    if (event.defaultPrevented || event.key !== "Escape") return;

    const target = event.target as HTMLElement | null;
    if (target) {
      const tag = target.tagName;
      if (
        target.isContentEditable ||
        tag === "INPUT" ||
        tag === "TEXTAREA" ||
        tag === "SELECT"
      ) {
        return;
      }
    }

    let handled = false;

    if (openState) {
      setOpenState(false);
      handled = true;
    }

    if (orbitMovedRef.current) {
      resetView();
      handled = true;
    }

    const activeElement =
      typeof document !== "undefined"
        ? (document.activeElement as HTMLElement | null)
        : null;
    if (activeElement && event.currentTarget.contains(activeElement)) {
      activeElement.blur();
      handled = true;
    }

    if (handled) event.preventDefault();
  }

  function handleStageClickCapture(event: React.MouseEvent<HTMLDivElement>) {
    if (suppressClickRef.current) {
      event.preventDefault();
      event.stopPropagation();
      suppressClickRef.current = false;
      clearClickTimer();
      return;
    }

    const target = event.target as Element | null;
    if (target?.closest?.(INTERACTIVE_SELECTOR)) return;

    setOpenState(!openState);
  }

  function handlePointerDown(event: React.PointerEvent<HTMLDivElement>) {
    const target = event.target as Element | null;
    if (target?.closest?.(INTERACTIVE_SELECTOR)) return;
    if (event.pointerType === "mouse" && event.button !== 0) return;
    if (event.isPrimary === false) return;
    if (reducedMotion) return;
    if (orbitDragRef.current) return;

    suppressClickRef.current = false;
    orbitDragRef.current = {
      pointerId: event.pointerId,
      pointerType: event.pointerType,
      startX: event.clientX,
      startY: event.clientY,
      startYaw: yawSpringRef.current.value,
      startPitch: pitchSpringRef.current.value,
      moved: false,
    };

    try {
      if (typeof event.currentTarget.setPointerCapture === "function") {
        event.currentTarget.setPointerCapture(event.pointerId);
      }
    } catch {
      // Pointer capture is a progressive enhancement.
    }
  }

  function handlePointerMove(event: React.PointerEvent<HTMLDivElement>) {
    const drag = orbitDragRef.current;
    if (!drag || drag.pointerId !== event.pointerId) return;

    const dx = event.clientX - drag.startX;
    const dy = event.clientY - drag.startY;

    if (!drag.moved) {
      if (Math.abs(dx) < 4 && Math.abs(dy) < 4) return;

      if (drag.pointerType === "touch" && Math.abs(dy) > Math.abs(dx)) {
        orbitDragRef.current = null;
        releasePointerCapture(event.currentTarget, drag.pointerId);
        return;
      }

      drag.moved = true;
      suppressClickRef.current = true;
      setDragging(true);
    }

    yawTargetRef.current = clamp(
      drag.startYaw + dx * YAW_SENSITIVITY,
      -ORBIT_YAW_LIMIT,
      ORBIT_YAW_LIMIT
    );
    pitchTargetRef.current = clamp(
      drag.startPitch - dy * PITCH_SENSITIVITY,
      -ORBIT_PITCH_LIMIT,
      ORBIT_PITCH_LIMIT
    );

    if (!orbitMovedRef.current) {
      orbitMovedRef.current = true;
      setOrbitMoved(true);
    }

    startLoop();
  }

  function handlePointerUp(event: React.PointerEvent<HTMLDivElement>) {
    const drag = orbitDragRef.current;
    if (!drag || drag.pointerId !== event.pointerId) return;

    orbitDragRef.current = null;
    releasePointerCapture(event.currentTarget, drag.pointerId);

    if (drag.moved) {
      setDragging(false);
      scheduleClickReset();
    }
  }

  function handlePointerCancel(event: React.PointerEvent<HTMLDivElement>) {
    const drag = orbitDragRef.current;
    if (!drag || drag.pointerId !== event.pointerId) return;

    orbitDragRef.current = null;
    releasePointerCapture(event.currentTarget, drag.pointerId);
    setDragging(false);
    if (drag.moved) scheduleClickReset();
  }

  function handleRailKeyDown(event: React.KeyboardEvent<HTMLUListElement>) {
    const target = event.target as HTMLElement | null;
    if (!target?.closest?.("[data-layer-rail='true']")) return;
    if (event.altKey || event.ctrlKey || event.metaKey) return;
    if (count <= 1) return;

    let next: number | null = null;
    switch (event.key) {
      case "ArrowDown":
      case "ArrowRight":
        next = (active + 1) % count;
        break;
      case "ArrowUp":
      case "ArrowLeft":
        next = (active - 1 + count) % count;
        break;
      case "Home":
        next = 0;
        break;
      case "End":
        next = count - 1;
        break;
      default:
        return;
    }

    event.preventDefault();
    selectLayer(next, true);
  }

  function handleStageKeyDown(event: React.KeyboardEvent<HTMLDivElement>) {
    if (event.target !== event.currentTarget) return;
    if (event.altKey || event.ctrlKey || event.metaKey) return;

    switch (event.key) {
      case "Enter":
      case " ":
        event.preventDefault();
        setOpenState(!openState);
        return;
      case "ArrowLeft":
        if (nudgeOrbit(-8, 0)) event.preventDefault();
        return;
      case "ArrowRight":
        if (nudgeOrbit(8, 0)) event.preventDefault();
        return;
      case "ArrowUp":
        if (nudgeOrbit(0, 6)) event.preventDefault();
        return;
      case "ArrowDown":
        if (nudgeOrbit(0, -6)) event.preventDefault();
        return;
      case "Home":
        if (orbitMovedRef.current) {
          event.preventDefault();
          resetView();
        }
        return;
      default:
        return;
    }
  }

  const renderProgress = reducedMotion
    ? exploded
      ? 1
      : 0
    : explodeSpringRef.current.value;
  const renderYaw = reducedMotion ? 0 : yawSpringRef.current.value;
  const renderPitch = reducedMotion ? 0 : pitchSpringRef.current.value;
  const renderVisuals = computeVisuals(
    {
      count,
      active,
      spacing: safeSpacing,
      rotation: safeRotation,
      tilt: safeTilt,
    },
    renderProgress,
    renderYaw,
    renderPitch
  );

  const liveText = activeLayer
    ? `Layer ${active + 1} of ${count}: ${activeLayer.label}${
        activeLayer.meta ? `. ${activeLayer.meta}` : ""
      }${activeLayer.description ? `. ${activeLayer.description}` : ""}`
    : "";
  const activeDescription = activeLayer?.description
    ? activeLayer.description
    : activeLayer
      ? `Layer ${active + 1} of ${count}`
      : "";

  return (
    <div
      ref={mergedRef}
      role="region"
      aria-label={ariaLabel}
      aria-describedby={count > 0 ? hintId : undefined}
      data-slot="exploded-layers"
      data-exploded={exploded ? "true" : "false"}
      className={cn("@container group relative w-full", className)}
      onPointerEnter={handlePointerEnter}
      onPointerLeave={handlePointerLeave}
      onPointerDownCapture={handlePointerDownCapture}
      onFocus={handleFocus}
      onBlur={handleBlur}
      onKeyDown={handleKeyDown}
      {...props}
    >
      {count > 0 ? (
        <>
          <div className="grid gap-3 @xl:grid-cols-[minmax(0,1fr)_14rem] @xl:items-stretch">
            <div
              id={stageId}
              role="group"
              tabIndex={0}
              aria-label="Layer stack stage"
              aria-describedby={hintId}
              data-slot="exploded-layers-stage"
              data-dragging={dragging ? "true" : undefined}
              onKeyDown={handleStageKeyDown}
              className={cn(
                "relative isolate h-[clamp(228px,62cqw,300px)] w-full touch-pan-y select-none overflow-hidden rounded-[var(--radius-2xl)] border border-line bg-soft/40",
                focusRingInset,
                !reducedMotion && count > 1 && "cursor-grab",
                dragging && "cursor-grabbing"
              )}
              onPointerDown={handlePointerDown}
              onPointerMove={handlePointerMove}
              onPointerUp={handlePointerUp}
              onPointerCancel={handlePointerCancel}
              onClickCapture={handleStageClickCapture}
            >
              <div
                aria-hidden="true"
                className="dot-grid pointer-events-none absolute inset-0 opacity-50 [mask-image:radial-gradient(ellipse_at_center,black_10%,transparent_76%)]"
              />

              <div
                className="absolute inset-0 flex items-center justify-center pb-2 @md:pb-7"
                style={{ perspective: "1100px", perspectiveOrigin: "50% 50%" }}
              >
                <div
                  ref={sceneRef}
                  data-slot="exploded-layers-scene"
                  className="preserve-3d relative h-0 w-0"
                  style={{ transform: renderVisuals.sceneTransform }}
                >
                  {layers.map((layer, index) => {
                    const isActive = index === active;
                    const layerLabel = `Layer ${index + 1} of ${count}: ${
                      layer.label
                    }${layer.meta ? `, ${layer.meta}` : ""}`;

                    return (
                      <div
                        key={layer.id || index}
                        ref={(node) => {
                          layerRefs.current[index] = node;
                        }}
                        role="group"
                        aria-label={isActive ? layerLabel : undefined}
                        aria-hidden={isActive ? undefined : true}
                        {...(isActive ? {} : { inert: true as const })}
                        data-slot="exploded-layers-layer"
                        data-index={index}
                        data-active={isActive ? "true" : "false"}
                        className={cn(
                          "backface-hidden absolute left-0 top-0 aspect-[3/2] w-[clamp(164px,42cqw,204px)] overflow-hidden rounded-[var(--radius-lg)] border bg-surface shadow-lg transition-[border-color,box-shadow] duration-300 ease-standard motion-reduce:transition-none",
                          isActive
                            ? "border-foreground/60 shadow-xl"
                            : "pointer-events-none border-line"
                        )}
                        style={{
                          transform: `translate(-50%, -50%) translateZ(${
                            renderVisuals.layerZ[index] ?? 0
                          }px)`,
                        }}
                      >
                        {layer.content !== undefined &&
                        layer.content !== null ? (
                          <div className="h-full w-full overflow-hidden rounded-[inherit]">
                            {layer.content}
                          </div>
                        ) : (
                          <div aria-hidden="true" className="h-full w-full">
                            <DefaultLayerFace variant={index % 4} />
                          </div>
                        )}

                        {!isActive && (
                          <div
                            aria-hidden="true"
                            className="pointer-events-none absolute inset-0 rounded-[inherit] bg-background/45 opacity-0 transition-opacity duration-300 ease-standard group-data-[exploded=true]:opacity-100 motion-reduce:transition-none"
                          />
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="absolute right-2.5 top-2.5 z-20 flex items-center gap-1.5">
                {orbitMoved ? (
                  <button
                    type="button"
                    aria-label="Reset view"
                    onClick={resetView}
                    className={cn(
                      "inline-flex size-8 cursor-pointer items-center justify-center rounded-full border border-line bg-surface/95 text-muted shadow-xs transition-colors duration-150 ease-standard hover:bg-soft hover:text-foreground motion-reduce:transition-none",
                      focusRing
                    )}
                  >
                    <RotateCcw className="size-3.5" aria-hidden="true" />
                  </button>
                ) : null}
                <button
                  type="button"
                  aria-label={
                    openState ? "Unpin layers" : "Pin layers expanded"
                  }
                  aria-pressed={openState}
                  onClick={() => setOpenState(!openState)}
                  className={cn(
                    "inline-flex size-8 cursor-pointer items-center justify-center rounded-full border bg-surface/95 shadow-xs transition-colors duration-150 ease-standard hover:bg-soft motion-reduce:transition-none",
                    openState
                      ? "border-foreground/50 text-foreground"
                      : "border-line text-muted hover:text-foreground",
                    focusRing
                  )}
                >
                  <Pin
                    className="size-3.5"
                    aria-hidden="true"
                    fill={openState ? "currentColor" : "none"}
                  />
                </button>
              </div>

              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 bottom-2.5 z-10 hidden justify-center @md:flex"
              >
                <span
                  className={cn(
                    "rounded-full border border-line bg-surface/90 px-2.5 py-1 text-[10px] font-medium text-muted shadow-xs transition-opacity duration-200 ease-standard motion-reduce:transition-none",
                    reducedMotion && exploded ? "opacity-0" : "opacity-100"
                  )}
                >
                  {exploded
                    ? reducedMotion
                      ? ""
                      : "Drag to orbit"
                    : "Hover or tap to expand"}
                </span>
              </div>
            </div>

            <aside
              data-slot="exploded-layers-rail"
              className="flex min-w-0 flex-col gap-2"
            >
              <div className="hidden items-center justify-between px-0.5 @xl:flex">
                <span className="text-[10px] font-medium uppercase tracking-[0.16em] text-faint">
                  Layers
                </span>
                <span className="font-mono text-[10px] text-faint">
                  {String(active + 1).padStart(2, "0")} /{" "}
                  {String(count).padStart(2, "0")}
                </span>
              </div>

              <ul
                aria-label="Choose active layer"
                onKeyDown={handleRailKeyDown}
                className="no-scrollbar -mx-1 flex min-w-0 items-center gap-1 overflow-x-auto px-1 @xl:mx-0 @xl:flex-col @xl:items-stretch @xl:gap-1.5 @xl:overflow-visible @xl:px-0"
              >
                {layers.map((layer, index) => {
                  const isActive = index === active;
                  const itemLabel = `Layer ${index + 1} of ${count}: ${
                    layer.label
                  }${layer.meta ? `, ${layer.meta}` : ""}`;

                  return (
                    <li
                      key={layer.id || index}
                      className="min-w-0 shrink-0 @xl:shrink"
                    >
                      <button
                        ref={(node) => {
                          railRefs.current[index] = node;
                        }}
                        type="button"
                        data-layer-rail="true"
                        data-index={index}
                        data-active={isActive ? "true" : "false"}
                        aria-label={itemLabel}
                        aria-current={isActive ? "true" : undefined}
                        aria-controls={stageId}
                        onClick={() => selectLayer(index)}
                        className={cn(
                          "flex min-h-9 w-full cursor-pointer items-center gap-2 rounded-[var(--radius-md)] border px-2.5 py-1.5 text-left transition-colors duration-150 ease-standard motion-reduce:transition-none @xl:min-h-11 @xl:gap-2.5",
                          isActive
                            ? "border-line-strong bg-surface text-foreground shadow-xs"
                            : "border-transparent bg-transparent text-muted hover:bg-soft hover:text-foreground",
                          focusRing
                        )}
                      >
                        <span
                          className={cn(
                            "font-mono text-[10px] tabular-nums",
                            isActive ? "text-foreground" : "text-faint"
                          )}
                        >
                          {String(index + 1).padStart(2, "0")}
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="block whitespace-nowrap text-xs font-medium @xl:truncate @xl:text-[13px]">
                            {layer.label}
                          </span>
                          {layer.meta ? (
                            <span className="mt-0.5 hidden truncate text-[10px] text-faint @xl:block">
                              {layer.meta}
                            </span>
                          ) : null}
                        </span>
                        <span
                          aria-hidden="true"
                          className={cn(
                            "block size-1.5 shrink-0 rounded-full transition-colors duration-150 ease-standard motion-reduce:transition-none",
                            isActive ? "bg-foreground" : "bg-line-strong"
                          )}
                        />
                      </button>
                    </li>
                  );
                })}
              </ul>

              <div
                data-slot="exploded-layers-detail"
                className="px-0.5 @xl:border-t @xl:border-line @xl:pt-2.5"
              >
                {activeLayer?.meta ? (
                  <p className="hidden text-[10px] font-medium uppercase tracking-[0.16em] text-faint @xl:block">
                    {activeLayer.meta}
                  </p>
                ) : null}
                <p
                  className={cn(
                    "line-clamp-1 text-xs leading-5 text-muted @xl:line-clamp-2",
                    activeLayer?.meta && "@xl:mt-1"
                  )}
                >
                  {activeDescription}
                </p>
              </div>
            </aside>
          </div>

          <p id={hintId} className="sr-only">
            Hover, focus or tap the stack to expand it. Focus the stage and
            press Enter or Space to pin it open, use the arrow keys to orbit
            within a limited angle, or choose a layer from the list. Press
            Escape to close.
          </p>
          <span aria-live="polite" aria-atomic="true" className="sr-only">
            {liveText}
          </span>
        </>
      ) : null}
    </div>
  );
});

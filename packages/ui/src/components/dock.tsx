"use client";

import * as React from "react";
import type { LucideIcon } from "lucide-react";

import { cn } from "../lib/cn";
import { focusRing } from "../lib/focus-ring";
import { clamp, damp } from "../lib/motion-engine";

/** One application icon in the Dock. */
export interface DockItem {
  /** Stable unique id. */
  id: string;
  /** Accessible and tooltip label. */
  label: string;
  /** Icon rendered inside the dock tile. */
  icon: LucideIcon;
  /** Optional action invoked when the tile is activated. */
  onClick?: () => void;
}

export interface DockProps
  extends Omit<React.HTMLAttributes<HTMLDivElement>, "children" | "onSelect"> {
  /** Icons rendered in the dock, left to right. */
  items: DockItem[];
  /** Id of the currently active application, shown with a dot indicator. */
  activeId?: string;
  /** Called when a dock item is activated. */
  onSelect?: (id: string) => void;
  /** Peak scale multiplier under the pointer. */
  magnification?: number;
  /** Pointer distance in pixels over which magnification falls off. */
  distance?: number;
  /** Base tile size in pixels. */
  baseSize?: number;
}

/**
 * Dock — a macOS-style dock. Icons magnify smoothly by pointer proximity
 * (rAF, no React state per frame) and settle back without bounce.
 */
export const Dock = React.forwardRef<HTMLDivElement, DockProps>(
  function Dock(
    {
      className,
      items,
      activeId,
      onSelect,
      magnification = 1.8,
      distance = 120,
      baseSize = 48,
      ...props
    },
    ref
  ) {
    const dockRef = React.useRef<HTMLDivElement | null>(null);
    const itemRefs = React.useRef<Array<HTMLButtonElement | null>>([]);
    const centersRef = React.useRef<number[]>([]);
    const currentRef = React.useRef<number[]>(items.map(() => 1));
    const targetRef = React.useRef<number[]>(items.map(() => 1));
    const pointerXRef = React.useRef<number | null>(null);
    const rafRef = React.useRef<number | null>(null);
    const lastTimeRef = React.useRef(0);
    const [hoveredId, setHoveredId] = React.useState<string | null>(null);
    const [focusedId, setFocusedId] = React.useState<string | null>(null);

    const setDockRef = React.useCallback(
      (node: HTMLDivElement | null) => {
        dockRef.current = node;
        if (typeof ref === "function") ref(node);
        else if (ref) (ref as React.MutableRefObject<HTMLDivElement | null>).current = node;
      },
      [ref]
    );

    const applyTransforms = React.useCallback(() => {
      itemRefs.current.forEach((node, index) => {
        if (!node) return;
        const scale = currentRef.current[index] ?? 1;
        const lift = Math.max(0, scale - 1) * 16;
        node.style.transform = `translate3d(0, ${(-lift).toFixed(2)}px, 0) scale(${scale.toFixed(4)})`;
      });
    }, []);

    const updateTargets = React.useCallback(() => {
      const pointerX = pointerXRef.current;
      if (pointerX === null) {
        targetRef.current = items.map(() => 1);
        return;
      }
      targetRef.current = centersRef.current.map((center) => {
        const delta = Math.abs(pointerX - center);
        const t = clamp(1 - delta / Math.max(distance, 1), 0, 1);
        const smooth = t * t * (3 - 2 * t);
        return 1 + (magnification - 1) * smooth;
      });
    }, [distance, items, magnification]);

    const loop = React.useCallback(
      (time: number) => {
        rafRef.current = null;
        const dt = Math.min((time - lastTimeRef.current) / 1000, 0.05);
        lastTimeRef.current = time;
        const factor = damp(dt, 16);
        let moving = false;

        currentRef.current = currentRef.current.map((value, index) => {
          const target = targetRef.current[index] ?? 1;
          const next = value + (target - value) * factor;
          if (Math.abs(target - next) > 0.001) moving = true;
          return Math.abs(target - next) <= 0.001 ? target : next;
        });

        applyTransforms();
        if (moving || pointerXRef.current !== null) {
          rafRef.current = window.requestAnimationFrame(loop);
        }
      },
      [applyTransforms]
    );

    const startLoop = React.useCallback(() => {
      if (rafRef.current !== null) return;
      lastTimeRef.current = performance.now();
      rafRef.current = window.requestAnimationFrame(loop);
    }, [loop]);

    const measureCenters = React.useCallback(() => {
      const dock = dockRef.current;
      if (!dock) return;
      centersRef.current = itemRefs.current.map((node) =>
        node ? node.offsetLeft + node.offsetWidth / 2 : 0
      );
    }, []);

    React.useEffect(() => {
      const dock = dockRef.current;
      if (!dock) return;

      const onPointerMove = (event: PointerEvent) => {
        if (event.pointerType === "touch" || event.pointerType === "pen") return;
        const rect = dock.getBoundingClientRect();
        pointerXRef.current = event.clientX - rect.left;
        if (centersRef.current.length !== items.length) measureCenters();
        updateTargets();
        startLoop();
      };

      const onPointerLeave = () => {
        pointerXRef.current = null;
        updateTargets();
        startLoop();
      };

      const onResize = () => {
        measureCenters();
        updateTargets();
      };

      dock.addEventListener("pointermove", onPointerMove);
      dock.addEventListener("pointerenter", measureCenters);
      dock.addEventListener("pointerleave", onPointerLeave);
      dock.addEventListener("pointercancel", onPointerLeave);
      window.addEventListener("resize", onResize);
      window.addEventListener("blur", onPointerLeave);

      return () => {
        dock.removeEventListener("pointermove", onPointerMove);
        dock.removeEventListener("pointerenter", measureCenters);
        dock.removeEventListener("pointerleave", onPointerLeave);
        dock.removeEventListener("pointercancel", onPointerLeave);
        window.removeEventListener("resize", onResize);
        window.removeEventListener("blur", onPointerLeave);
        if (rafRef.current !== null) window.cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      };
    }, [items.length, measureCenters, startLoop, updateTargets]);

    // Keep spring arrays aligned if items change, resetting removed entries.
    React.useEffect(() => {
      if (currentRef.current.length !== items.length) {
        currentRef.current = items.map((_, index) => currentRef.current[index] ?? 1);
        targetRef.current = items.map(() => 1);
        applyTransforms();
      }
    }, [applyTransforms, items]);

    return (
      <div className="flex w-full justify-center">
        <div
          ref={setDockRef}
          role="toolbar"
          aria-label="Dock"
          className={cn(
            "inline-flex items-end gap-2 rounded-2xl border border-line bg-surface/85 px-3 pb-2 pt-3 shadow-[0_1px_2px_rgb(0_0_0/0.05),0_16px_36px_-18px_rgb(0_0_0/0.35)] backdrop-blur-xl",
            className
          )}
          {...props}
        >
          {items.map((item, index) => {
            const Icon = item.icon;
            const active = item.id === activeId;
            const tooltipVisible =
              hoveredId === item.id || focusedId === item.id;
            return (
              <button
                key={item.id}
                ref={(node) => {
                  itemRefs.current[index] = node;
                }}
                type="button"
                aria-label={item.label}
                aria-current={active ? "page" : undefined}
                onClick={() => {
                  onSelect?.(item.id);
                  item.onClick?.();
                }}
                onPointerEnter={(event) => {
                  if (event.pointerType !== "touch") setHoveredId(item.id);
                }}
                onPointerLeave={() => setHoveredId(null)}
                onFocus={() => setFocusedId(item.id)}
                onBlur={() => setFocusedId(null)}
                style={{ width: baseSize, height: baseSize }}
                className={cn(
                  "group relative inline-flex shrink-0 touch-manipulation select-none items-center justify-center rounded-xl border border-line bg-soft text-foreground shadow-xs",
                  "origin-bottom transition-colors duration-fast hover:border-line-strong active:scale-95 motion-reduce:transform-none",
                  focusRing
                )}
              >
                <Icon className="size-[52%]" aria-hidden="true" strokeWidth={1.7} />
                <span
                  aria-hidden="true"
                  className={cn(
                    "pointer-events-none absolute bottom-full left-1/2 mb-3 -translate-x-1/2 whitespace-nowrap rounded-md border border-line bg-surface px-2 py-1 text-[11px] font-medium text-foreground shadow-sm transition-[opacity,transform] duration-fast ease-out motion-reduce:transition-none",
                    tooltipVisible
                      ? "translate-y-0 opacity-100"
                      : "translate-y-1 opacity-0"
                  )}
                >
                  {item.label}
                </span>
                {active ? (
                  <span
                    aria-hidden="true"
                    className="absolute -bottom-[7px] left-1/2 size-1 -translate-x-1/2 rounded-full bg-foreground"
                  />
                ) : null}
              </button>
            );
          })}
        </div>
      </div>
    );
  }
);

"use client";

import * as React from "react";
import { AnimatePresence, domAnimation, m } from "motion/react";

import { useLabelId } from "../lib/a11y";
import { cn } from "../lib/cn";
import { usePrefersReducedMotion } from "../lib/motion";
import {
  motionMetrics,
  MotionProvider,
  transitions,
} from "../lib/motion-transitions";
import {
  resolvePanelDirection,
  type PanelDirection,
} from "../lib/morphing-panel";

export type { PanelDirection };

export interface MorphingPanelView {
  /** Stable id matched against the panel's `view` prop. */
  id: string;
  /** Heading rendered at the top of the view and focused when the view changes. */
  title: string;
  /** View body. Keep width fluid so the panel can measure its content. */
  content: React.ReactNode;
}

export interface MorphingPanelChangeDetail {
  /** The view that was active before this change. */
  previousView: string;
  /** Resolved direction of the change. */
  direction: PanelDirection;
}

export interface MorphingPanelProps
  extends Omit<React.HTMLAttributes<HTMLDivElement>, "children" | "onChange"> {
  /** Id of the active view. */
  view: string;
  /** Ordered list of views. Order also determines inferred direction. */
  views: MorphingPanelView[];
  /** Override the inferred direction, e.g. after a non-linear jump. */
  direction?: PanelDirection;
  /** Called after the active view changes, with the resolved direction. */
  onViewChange?: (view: string, detail: MorphingPanelChangeDetail) => void;
  /** Heading level for each view title. Defaults to 3. */
  headingLevel?: 2 | 3 | 4 | 5 | 6;
}

const panelVariants = {
  enter: (direction: PanelDirection) => ({
    opacity: 0,
    x:
      direction === "forward"
        ? motionMetrics.panelSlideDistance
        : -motionMetrics.panelSlideDistance,
  }),
  center: { opacity: 1, x: 0 },
  exit: (direction: PanelDirection) => ({
    opacity: 0,
    x:
      direction === "forward"
        ? -motionMetrics.panelSlideDistance
        : motionMetrics.panelSlideDistance,
  }),
};

const useIsoLayoutEffect =
  typeof window !== "undefined" ? React.useLayoutEffect : React.useEffect;

/**
 * MorphingPanel — one container that morphs between multi-step views.
 *
 * Views are measured with `ResizeObserver`; the container animates numeric
 * width and height to the incoming view and never animates `height: auto`.
 * The outgoing view fades and slides in the direction of travel while the
 * incoming view enters from the opposite edge. Focus moves to the incoming
 * view heading and a polite live region announces it.
 */
export const MorphingPanel = React.forwardRef<HTMLDivElement, MorphingPanelProps>(
  function MorphingPanel(
    {
      view,
      views,
      direction,
      onViewChange,
      headingLevel = 3,
      className,
      style,
      ...props
    },
    ref
  ) {
    const reduced = usePrefersReducedMotion();
    const baseId = useLabelId();
    const rootRef = React.useRef<HTMLDivElement | null>(null);
    const headingRefs = React.useRef<Record<string, HTMLHeadingElement | null>>(
      {}
    );

    const activeView = views.find((item) => item.id === view) ?? views[0];
    const activeId = activeView?.id ?? "";
    const [size, setSize] = React.useState({ width: 0, height: 0 });
    const [rootWidth, setRootWidth] = React.useState<number | null>(null);
    const [announcement, setAnnouncement] = React.useState("");
    const [directionState, setDirectionState] = React.useState<{
      view: string;
      direction: PanelDirection;
    }>({
      view: activeId,
      direction: direction ?? "forward",
    });
    const previousViewRef = React.useRef<string | null>(null);
    const onViewChangeRef = React.useRef(onViewChange);
    onViewChangeRef.current = onViewChange;
    const activeViewRef = React.useRef(activeView);
    activeViewRef.current = activeView;
    const viewsRef = React.useRef(views);
    viewsRef.current = views;
    const directionRef = React.useRef(direction);
    directionRef.current = direction;

    if (directionState.view !== activeId) {
      // Render-phase update resolves the direction before the new layer is
      // committed, so the exiting layer keeps the correct custom variant.
      setDirectionState({
        view: activeId,
        direction: resolvePanelDirection(
          viewsRef.current,
          directionState.view,
          activeId,
          directionRef.current
        ),
      });
    }

    const resolvedDirection =
      directionState.view === activeId
        ? directionState.direction
        : direction ?? "forward";

    const setRootRef = React.useCallback(
      (node: HTMLDivElement | null) => {
        rootRef.current = node;
        if (typeof ref === "function") ref(node);
        else if (ref) {
          (ref as React.MutableRefObject<HTMLDivElement | null>).current = node;
        }
      },
      [ref]
    );

    const measure = React.useCallback(() => {
      const root = rootRef.current;
      const layer = headingRefs.current[activeId]?.parentElement;
      if (!root || !layer) return;

      const rootRect = root.getBoundingClientRect();
      const layerRect = layer.getBoundingClientRect();
      const nextRootWidth = rootRect.width > 0 ? rootRect.width : null;
      const width = layerRect.width || layer.offsetWidth;
      const height = layerRect.height || layer.offsetHeight;

      setRootWidth((current) =>
        current === nextRootWidth ? current : nextRootWidth
      );

      if (width > 0 && height > 0) {
        setSize((current) =>
          Math.abs(current.width - width) < 0.5 &&
          Math.abs(current.height - height) < 0.5
            ? current
            : { width, height }
        );
      }
    }, [activeId]);

    // Measure before paint whenever the active view (or available width) changes.
    useIsoLayoutEffect(() => {
      measure();
    }, [measure, rootWidth]);

    // Track container resizes and content reflow (images, validation, fonts).
    React.useEffect(() => {
      if (typeof ResizeObserver === "undefined") return;
      const root = rootRef.current;
      const layer = headingRefs.current[activeId]?.parentElement;
      if (!root || !layer) return;

      const observer = new ResizeObserver(() => measure());
      observer.observe(root);
      observer.observe(layer);
      return () => observer.disconnect();
    }, [activeId, measure]);

    // Focus the new heading, announce it and notify the caller.
    React.useEffect(() => {
      const previous = previousViewRef.current;
      previousViewRef.current = activeId;

      if (previous === null || previous === activeId) return;
      const nextView = activeViewRef.current;
      if (!nextView) return;

      const nextDirection = resolvePanelDirection(
        viewsRef.current,
        previous,
        activeId,
        directionRef.current
      );

      setAnnouncement(nextView.title);
      headingRefs.current[activeId]?.focus({ preventScroll: true });
      onViewChangeRef.current?.(activeId, {
        previousView: previous,
        direction: nextDirection,
      });
    }, [activeId]);

    if (!activeView) return null;

    const HeadingTag = `h${headingLevel}` as React.ElementType;
    const hasNumericSize = size.width > 0 && size.height > 0;
    const headingId = `${baseId}-${activeId}-heading`;

    return (
      <MotionProvider features={domAnimation}>
        <div
          ref={setRootRef}
          className={cn("relative max-w-full", className)}
          style={style}
          {...props}
        >
          <m.div
            data-slot="morphing-panel-container"
            initial={false}
            animate={
              hasNumericSize
                ? { width: size.width, height: size.height }
                : undefined
            }
            transition={reduced ? transitions.instant : transitions.panelSize}
            className="relative max-w-full overflow-hidden"
          >
            <AnimatePresence initial={false} custom={resolvedDirection} mode="sync">
              <m.div
                key={activeId}
                ref={(node) => {
                  if (node) {
                    headingRefs.current[activeId] =
                      node.querySelector<HTMLHeadingElement>(
                        "[data-panel-heading]"
                      );
                  }
                }}
                data-slot="morphing-panel-layer"
                data-view={activeId}
                custom={resolvedDirection}
                variants={panelVariants}
                initial={reduced ? false : "enter"}
                animate="center"
                exit={
                  reduced
                    ? { opacity: 0, transition: transitions.instant }
                    : "exit"
                }
                transition={reduced ? transitions.instant : transitions.base}
                className={cn(
                  "max-w-full",
                  hasNumericSize || rootWidth !== null
                    ? "absolute left-0 top-0"
                    : "relative",
                  "w-max"
                )}
                style={{
                  maxWidth: rootWidth ?? "100%",
                }}
              >
                <section aria-labelledby={headingId} className="w-max max-w-full">
                  <HeadingTag
                    id={headingId}
                    data-panel-heading="true"
                    tabIndex={-1}
                    ref={(node: HTMLHeadingElement | null) => {
                      if (node) headingRefs.current[activeId] = node;
                      else if (headingRefs.current[activeId] === node) {
                        delete headingRefs.current[activeId];
                      }
                    }}
                    className="text-sm font-medium tracking-[-0.01em] text-foreground outline-none focus-visible:underline focus-visible:underline-offset-4"
                  >
                    {activeView.title}
                  </HeadingTag>
                  <div className="mt-3">{activeView.content}</div>
                </section>
              </m.div>
            </AnimatePresence>
          </m.div>

          <span role="status" aria-live="polite" aria-atomic="true" className="sr-only">
            {announcement}
          </span>
        </div>
      </MotionProvider>
    );
  }
);

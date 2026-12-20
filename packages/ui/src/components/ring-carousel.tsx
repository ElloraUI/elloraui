"use client";

import * as React from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";

import { useControllableState } from "../lib/a11y";
import { cn } from "../lib/cn";
import { focusRing } from "../lib/focus-ring";
import { usePrefersReducedMotion } from "../lib/motion";
import { clamp, stepSpring } from "../lib/motion-engine";
import { useElementSize, useInViewPause } from "../lib/spatial";

/**
 * RingCarousel — a horizontal 3D cylinder of cards that rotates toward the
 * active slide with spring inertia.
 *
 * The ring is laid out with CSS `preserve-3d` transforms; a requestAnimationFrame
 * loop only updates opacity, scale and rotation on slide refs while motion is
 * in flight. Pointer drags, horizontal trackpad gestures, arrow keys, buttons
 * and dots all move the same index. Page scrolling is never cancelled and
 * non-front slides are inert and hidden from assistive technology.
 */

const SPRING = { stiffness: 180, damping: 26.8 } as const;
const SNAP_PROJECTION = 0.16;
const MAX_FLICK_VELOCITY = 6;
const WHEEL_THRESHOLD = 48;
const WHEEL_COOLDOWN_MS = 320;

function finiteOr(value: number, fallback: number): number {
  return Number.isFinite(value) ? value : fallback;
}

function wrapIndex(value: number, count: number): number {
  if (count <= 0) return 0;
  const rounded = Number.isFinite(value) ? Math.round(value) : 0;
  return ((rounded % count) + count) % count;
}

function nearestEquivalent(index: number, position: number, count: number): number {
  if (count <= 0) return 0;
  return index + count * Math.round((position - index) / count);
}

function round(value: number, digits: number): number {
  const factor = 10 ** digits;
  return Math.round(value * factor) / factor;
}

interface SlideVisual {
  transform: string;
  opacity: number;
  zIndex: number;
  visibility: "visible" | "hidden";
}

function getSlideVisual(
  index: number,
  position: number,
  count: number,
  radius: number,
  perspectiveCompensation: number,
  reducedMotion: boolean,
  activeIndex: number
): SlideVisual {
  if (reducedMotion) {
    const active = index === activeIndex;
    return {
      transform: "none",
      opacity: active ? 1 : 0,
      zIndex: active ? 1 : 0,
      visibility: active ? "visible" : "hidden",
    };
  }

  if (count <= 1) {
    return {
      transform: "none",
      opacity: 1,
      zIndex: 1,
      visibility: "visible",
    };
  }

  let delta = index - position;
  delta -= count * Math.round(delta / count);

  const theta = (delta / count) * Math.PI * 2;
  const frontness = clamp((Math.cos(theta) + 1) / 2, 0, 1);
  const degrees = (theta * 180) / Math.PI;
  const scale = (0.88 + 0.12 * frontness) * perspectiveCompensation;
  const opacity = 0.12 + 0.88 * Math.pow(frontness, 1.8);

  return {
    transform: `rotateY(${round(degrees, 3)}deg) translateZ(${radius}px) scale(${round(scale, 4)})`,
    opacity: round(opacity, 3),
    zIndex: Math.round(frontness * 100),
    visibility: "visible",
  };
}

export interface RingCarouselProps
  extends Omit<React.HTMLAttributes<HTMLDivElement>, "children"> {
  /** Slides rendered around the ring. */
  items: React.ReactNode[];
  /** Optional short labels used for slide and dot accessible names. */
  labels?: string[];
  /** Controlled active slide index. Omit for uncontrolled state. */
  index?: number;
  /** Initial active slide index when uncontrolled. Defaults to 0. */
  defaultIndex?: number;
  /** Called whenever the active slide index changes. */
  onIndexChange?: (index: number) => void;
  /** Advance automatically while visible, idle and not focused or hovered. */
  autoPlay?: boolean;
  /** Autoplay interval in milliseconds, clamped to 1500–20000. Defaults to 5000. */
  autoPlayInterval?: number;
  /** Slide width in pixels, clamped to 160–480. Defaults to 280. */
  itemWidth?: number;
  /** Slide height in pixels, clamped to 140–560. Defaults to 320. */
  itemHeight?: number;
  /** CSS perspective distance in pixels, clamped to 600–2400. Defaults to 1200. */
  perspective?: number;
  /** Show the previous/next buttons and pagination dots. Defaults to true. */
  showControls?: boolean;
  /** Accessible name for the carousel region. Defaults to "3D ring carousel". */
  ariaLabel?: string;
  /** Additional classes merged onto the root element. */
  className?: string;
}

interface DragState {
  pointerId: number;
  startX: number;
  startY: number;
  lastX: number;
  lastTime: number;
  startPosition: number;
  lastPosition: number;
  velocity: number;
  moved: boolean;
  distance: number;
}

export const RingCarousel = React.forwardRef<HTMLDivElement, RingCarouselProps>(
  function RingCarousel(
    {
      items,
      labels,
      index,
      defaultIndex = 0,
      onIndexChange,
      autoPlay = false,
      autoPlayInterval = 5000,
      itemWidth = 280,
      itemHeight = 320,
      perspective = 1200,
      showControls = true,
      ariaLabel = "3D ring carousel",
      className,
      onKeyDown,
      onPointerDown,
      onPointerMove,
      onPointerUp,
      onPointerCancel,
      onPointerEnter,
      onPointerLeave,
      onFocus,
      onBlur,
      onWheel,
      onClickCapture,
      ...props
    },
    ref
  ) {
    const reducedMotion = usePrefersReducedMotion();
    const count = items.length;

    const [currentIndex, setCurrentIndex] = useControllableState<number>({
      value: index,
      defaultValue: defaultIndex,
      onChange: onIndexChange,
      name: "RingCarousel",
    });

    const activeIndex = wrapIndex(currentIndex, count);

    const safeItemWidth = clamp(finiteOr(itemWidth, 280), 160, 480);
    const safeItemHeight = clamp(finiteOr(itemHeight, 320), 140, 560);
    const safePerspective = clamp(finiteOr(perspective, 1200), 600, 2400);
    const interval = clamp(finiteOr(autoPlayInterval, 5000), 1500, 20000);

    const rootRef = React.useRef<HTMLDivElement>(null);
    const stageId = React.useId();
    const measured = useElementSize(rootRef);
    const inView = useInViewPause(rootRef);

    const effectiveWidth =
      measured.width > 0
        ? clamp(Math.min(safeItemWidth, measured.width - 16), 140, safeItemWidth)
        : safeItemWidth;
    const effectiveHeight = Math.round(
      clamp(
        safeItemHeight * (effectiveWidth / safeItemWidth),
        120,
        safeItemHeight
      )
    );

    const rawRadius =
      count <= 1
        ? 0
        : count === 2
          ? effectiveWidth * 0.62
          : (effectiveWidth * 1.12) / 2 / Math.tan(Math.PI / count);
    const radius = Math.round(Math.min(rawRadius, safePerspective * 0.55));
    const perspectiveCompensation =
      radius > 0 ? clamp(1 - radius / safePerspective, 0.4, 1) : 1;

    const stageHeight = effectiveHeight + 24;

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

    const slideRefs = React.useRef<Array<HTMLDivElement | null>>([]);
    const dotRefs = React.useRef<Array<HTMLButtonElement | null>>([]);
    const geometryRef = React.useRef({
      count,
      width: effectiveWidth,
      height: effectiveHeight,
      radius,
      perspectiveCompensation,
    });

    const springRef = React.useRef({ value: activeIndex, velocity: 0 });
    const targetRef = React.useRef(activeIndex);
    const rafRef = React.useRef<number | null>(null);
    const lastFrameRef = React.useRef(0);
    const activeIndexRef = React.useRef(activeIndex);
    const reducedRef = React.useRef(reducedMotion);
    const prevCountRef = React.useRef(count);
    const dragRef = React.useRef<DragState | null>(null);
    const suppressClickRef = React.useRef(false);
    const clickResetTimerRef = React.useRef<number | null>(null);
    const fallbackTimerRef = React.useRef<number | null>(null);
    const focusAfterRef = React.useRef<"slide" | "dot" | null>(null);
    const wheelAccumRef = React.useRef(0);
    const wheelLastRef = React.useRef(-Infinity);

    const [hovered, setHovered] = React.useState(false);
    const [focused, setFocused] = React.useState(false);
    const [dragging, setDragging] = React.useState(false);

    function setSlidesWillChange(value: string) {
      for (const slide of slideRefs.current) {
        if (slide) slide.style.willChange = value;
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
      setSlidesWillChange("");
    }

    function applyPosition(position: number) {
      const slides = slideRefs.current;
      const geometry = geometryRef.current;
      const reduced = reducedRef.current;
      const active = activeIndexRef.current;

      for (let slideIndex = 0; slideIndex < slides.length; slideIndex += 1) {
        const slide = slides[slideIndex];
        if (!slide) continue;

        const visual = getSlideVisual(
          slideIndex,
          position,
          geometry.count,
          geometry.radius,
          geometry.perspectiveCompensation,
          reduced,
          active
        );

        slide.style.transform = visual.transform;
        slide.style.opacity = String(visual.opacity);
        slide.style.zIndex = String(visual.zIndex);
        slide.style.visibility = visual.visibility;
      }
    }

    function frame(now: number) {
      rafRef.current = null;

      if (reducedRef.current) {
        stopLoop();
        applyPosition(activeIndexRef.current);
        return;
      }

      const dt = clamp((now - lastFrameRef.current) / 1000, 0.001, 0.05);
      lastFrameRef.current = now;

      const moving = stepSpring(springRef.current, targetRef.current, dt, SPRING);
      applyPosition(springRef.current.value);

      if (moving) {
        rafRef.current = window.requestAnimationFrame(frame);
      } else {
        springRef.current.value = targetRef.current;
        applyPosition(springRef.current.value);
        setSlidesWillChange("");
      }
    }

    function startLoop() {
      if (reducedRef.current) return;
      if (
        typeof window === "undefined" ||
        typeof window.requestAnimationFrame !== "function"
      ) {
        springRef.current.value = targetRef.current;
        springRef.current.velocity = 0;
        applyPosition(springRef.current.value);
        return;
      }
      if (rafRef.current !== null) return;

      setSlidesWillChange("transform, opacity");
      lastFrameRef.current = performance.now();
      rafRef.current = window.requestAnimationFrame(frame);
    }

    function clearPendingTimers() {
      if (clickResetTimerRef.current !== null) {
        window.clearTimeout(clickResetTimerRef.current);
        clickResetTimerRef.current = null;
      }
      if (fallbackTimerRef.current !== null) {
        window.clearTimeout(fallbackTimerRef.current);
        fallbackTimerRef.current = null;
      }
    }

    function scheduleClickReset() {
      if (clickResetTimerRef.current !== null) {
        window.clearTimeout(clickResetTimerRef.current);
      }
      clickResetTimerRef.current = window.setTimeout(() => {
        suppressClickRef.current = false;
        clickResetTimerRef.current = null;
      }, 0);
    }

    function releasePointerCapture(element: Element, pointerId: number) {
      const target = element as Element & {
        hasPointerCapture?: (id: number) => boolean;
        releasePointerCapture?: (id: number) => void;
      };
      try {
        if (
          target.hasPointerCapture?.(pointerId) &&
          target.releasePointerCapture
        ) {
          target.releasePointerCapture(pointerId);
        }
      } catch {
        // Synthetic or detached pointers may not support capture.
      }
    }

    function navigate(direction: 1 | -1, focusTarget: "slide" | "dot" | null) {
      if (count <= 1) return;
      const next = wrapIndex(activeIndexRef.current + direction, count);
      if (next === activeIndexRef.current) return;
      focusAfterRef.current = focusTarget;
      setCurrentIndex(next);
    }

    function goTo(nextIndex: number, focusTarget: "slide" | "dot" | null) {
      if (count <= 1) return;
      const next = wrapIndex(nextIndex, count);
      if (next === activeIndexRef.current) return;
      focusAfterRef.current = focusTarget;
      setCurrentIndex(next);
    }

    React.useLayoutEffect(() => {
      geometryRef.current = {
        count,
        width: effectiveWidth,
        height: effectiveHeight,
        radius,
        perspectiveCompensation,
      };
      activeIndexRef.current = activeIndex;
      reducedRef.current = reducedMotion;

      const countChanged = prevCountRef.current !== count;
      prevCountRef.current = count;

      if (count <= 0) {
        stopLoop();
        return;
      }

      if (reducedMotion || countChanged) {
        stopLoop();
        springRef.current.value = activeIndex;
        springRef.current.velocity = 0;
        targetRef.current = activeIndex;
        applyPosition(activeIndex);
        return;
      }

      const nearest = nearestEquivalent(activeIndex, springRef.current.value, count);
      if (Math.abs(nearest - targetRef.current) > 0.0005) {
        targetRef.current = nearest;
        startLoop();
      }

      applyPosition(springRef.current.value);
    }, [
      activeIndex,
      count,
      reducedMotion,
      effectiveWidth,
      effectiveHeight,
      radius,
      perspectiveCompensation,
    ]);

    React.useLayoutEffect(() => {
      const focusTarget = focusAfterRef.current;
      if (!focusTarget) return;

      if (focusTarget === "dot") {
        const dot = dotRefs.current[activeIndex];
        if (dot) dot.focus({ preventScroll: true });
        focusAfterRef.current = null;
      } else {
        const slide = slideRefs.current[activeIndex];
        if (slide) slide.focus({ preventScroll: true });
        focusAfterRef.current = null;
      }
    }, [activeIndex]);

    React.useEffect(
      () => () => {
        cancelFrame();
        clearPendingTimers();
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
        const next = wrapIndex(activeIndexRef.current + 1, count);
        setCurrentIndex(next);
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
      setCurrentIndex,
    ]);

    function handleKeyDown(event: React.KeyboardEvent<HTMLDivElement>) {
      onKeyDown?.(event);
      if (event.defaultPrevented || count <= 1) return;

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

      const inSlide = Boolean(
        target?.closest?.('[data-slot="ring-carousel-slide"]')
      );
      const onDot = Boolean(target?.closest?.('[data-ring-dot="true"]'));
      const focusTarget: "slide" | "dot" | null = onDot
        ? "dot"
        : inSlide
          ? "slide"
          : null;

      switch (event.key) {
        case "ArrowRight":
          event.preventDefault();
          navigate(1, focusTarget);
          break;
        case "ArrowLeft":
          event.preventDefault();
          navigate(-1, focusTarget);
          break;
        case "Home":
          event.preventDefault();
          goTo(0, focusTarget);
          break;
        case "End":
          event.preventDefault();
          goTo(count - 1, focusTarget);
          break;
        default:
          break;
      }
    }

    function handlePointerDown(event: React.PointerEvent<HTMLDivElement>) {
      onPointerDown?.(event);
      if (event.defaultPrevented || count <= 1) return;
      if (event.pointerType === "mouse" && event.button !== 0) return;
      if (event.isPrimary === false) return;
      if (dragRef.current) return;

      const target = event.target as Element | null;
      if (
        target?.closest?.(
          'a, button, input, textarea, select, label, [contenteditable="true"], [role="button"]'
        )
      ) {
        return;
      }

      suppressClickRef.current = false;
      dragRef.current = {
        pointerId: event.pointerId,
        startX: event.clientX,
        startY: event.clientY,
        lastX: event.clientX,
        lastTime: performance.now(),
        startPosition: springRef.current.value,
        lastPosition: springRef.current.value,
        velocity: 0,
        moved: false,
        distance: Math.max(120, geometryRef.current.width * 1.05),
      };
      setDragging(true);

      try {
        if (
          typeof event.currentTarget.setPointerCapture === "function"
        ) {
          event.currentTarget.setPointerCapture(event.pointerId);
        }
      } catch {
        // Pointer capture is a progressive enhancement.
      }
    }

    function handlePointerMove(event: React.PointerEvent<HTMLDivElement>) {
      onPointerMove?.(event);
      const drag = dragRef.current;
      if (!drag || drag.pointerId !== event.pointerId) return;

      const dx = event.clientX - drag.startX;
      const dy = event.clientY - drag.startY;

      if (!drag.moved) {
        if (Math.abs(dx) < 4 && Math.abs(dy) < 4) return;

        if (
          event.pointerType === "touch" &&
          Math.abs(dy) > Math.abs(dx) &&
          Math.abs(dy) > 6
        ) {
          dragRef.current = null;
          setDragging(false);
          releasePointerCapture(event.currentTarget, event.pointerId);
          return;
        }

        drag.moved = true;
        suppressClickRef.current = true;
        cancelFrame();
        setSlidesWillChange("transform, opacity");
        drag.lastX = event.clientX;
        drag.lastTime = performance.now();
      }

      const now = performance.now();
      const dt = Math.max(0.001, (now - drag.lastTime) / 1000);
      const position = drag.startPosition - dx / drag.distance;
      const instantVelocity =
        -(event.clientX - drag.lastX) / drag.distance / dt;

      drag.velocity = clamp(
        drag.velocity * 0.6 + instantVelocity * 0.4,
        -MAX_FLICK_VELOCITY,
        MAX_FLICK_VELOCITY
      );
      drag.lastX = event.clientX;
      drag.lastTime = now;
      drag.lastPosition = position;

      springRef.current.value = position;
      springRef.current.velocity = 0;

      if (!reducedRef.current) applyPosition(position);
    }

    function handlePointerUp(event: React.PointerEvent<HTMLDivElement>) {
      onPointerUp?.(event);
      const drag = dragRef.current;
      if (!drag || drag.pointerId !== event.pointerId) return;

      dragRef.current = null;
      setDragging(false);
      releasePointerCapture(event.currentTarget, event.pointerId);

      if (!drag.moved) {
        suppressClickRef.current = false;
        return;
      }

      scheduleClickReset();

      if (reducedRef.current) {
        stopLoop();
        springRef.current.value = activeIndexRef.current;
        springRef.current.velocity = 0;
        targetRef.current = activeIndexRef.current;
        const projected =
          drag.lastPosition + drag.velocity * SNAP_PROJECTION;
        const next = wrapIndex(projected, count);
        if (next !== activeIndexRef.current) setCurrentIndex(next);
        applyPosition(activeIndexRef.current);
        return;
      }

      const projected = drag.lastPosition + drag.velocity * SNAP_PROJECTION;
      const target = Math.round(projected);
      const next = wrapIndex(target, count);

      springRef.current.value = drag.lastPosition;
      springRef.current.velocity = drag.velocity;
      targetRef.current = target;
      startLoop();

      if (next !== activeIndexRef.current) {
        setCurrentIndex(next);
        if (index !== undefined) {
          if (fallbackTimerRef.current !== null) {
            window.clearTimeout(fallbackTimerRef.current);
          }
          fallbackTimerRef.current = window.setTimeout(() => {
            fallbackTimerRef.current = null;
            if (activeIndexRef.current !== next) {
              targetRef.current = nearestEquivalent(
                activeIndexRef.current,
                springRef.current.value,
                count
              );
              springRef.current.velocity = 0;
              startLoop();
            }
          }, 80);
        }
      }
      applyPosition(drag.lastPosition);
    }

    function handlePointerCancel(event: React.PointerEvent<HTMLDivElement>) {
      onPointerCancel?.(event);
      const drag = dragRef.current;
      if (!drag || drag.pointerId !== event.pointerId) return;

      dragRef.current = null;
      setDragging(false);
      suppressClickRef.current = false;
      releasePointerCapture(event.currentTarget, event.pointerId);
      if (!drag.moved) return;

      if (reducedRef.current) {
        stopLoop();
        springRef.current.value = activeIndexRef.current;
        springRef.current.velocity = 0;
        targetRef.current = activeIndexRef.current;
        applyPosition(activeIndexRef.current);
        return;
      }

      springRef.current.value = drag.lastPosition;
      springRef.current.velocity = 0;
      targetRef.current = nearestEquivalent(
        activeIndexRef.current,
        drag.lastPosition,
        count
      );
      startLoop();
    }

    function handlePointerEnter(event: React.PointerEvent<HTMLDivElement>) {
      onPointerEnter?.(event);
      if (event.pointerType !== "touch") setHovered(true);
    }

    function handlePointerLeave(event: React.PointerEvent<HTMLDivElement>) {
      onPointerLeave?.(event);
      if (event.pointerType !== "touch") setHovered(false);
    }

    function handleFocus(event: React.FocusEvent<HTMLDivElement>) {
      onFocus?.(event);
      setFocused(true);
    }

    function handleBlur(event: React.FocusEvent<HTMLDivElement>) {
      onBlur?.(event);
      const related = event.relatedTarget as Node | null;
      if (!related || !event.currentTarget.contains(related)) {
        setFocused(false);
      }
    }

    function handleWheel(event: React.WheelEvent<HTMLDivElement>) {
      onWheel?.(event);
      if (event.defaultPrevented || count <= 1 || reducedMotion) return;
      if (Math.abs(event.deltaX) <= Math.abs(event.deltaY)) return;

      const now = performance.now();
      if (now - wheelLastRef.current > WHEEL_COOLDOWN_MS) {
        wheelAccumRef.current = 0;
      }
      wheelAccumRef.current += event.deltaX;

      if (
        Math.abs(wheelAccumRef.current) >= WHEEL_THRESHOLD &&
        now - wheelLastRef.current > WHEEL_COOLDOWN_MS
      ) {
        const direction = wheelAccumRef.current > 0 ? 1 : -1;
        wheelAccumRef.current = 0;
        wheelLastRef.current = now;
        navigate(direction, null);
      }
    }

    function handleClickCapture(event: React.MouseEvent<HTMLDivElement>) {
      if (suppressClickRef.current) {
        event.preventDefault();
        event.stopPropagation();
        suppressClickRef.current = false;
        if (clickResetTimerRef.current !== null) {
          window.clearTimeout(clickResetTimerRef.current);
          clickResetTimerRef.current = null;
        }
        return;
      }
      onClickCapture?.(event);
    }

    const renderPosition = reducedMotion ? activeIndex : springRef.current.value;

    return (
      <div
        ref={mergedRef}
        role="region"
        aria-roledescription="carousel"
        aria-label={ariaLabel}
        data-slot="ring-carousel"
        data-dragging={dragging ? "true" : undefined}
        className={cn(
          "relative isolate w-full min-w-0 select-none touch-pan-y",
          className
        )}
        onKeyDown={handleKeyDown}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerCancel}
        onPointerEnter={handlePointerEnter}
        onPointerLeave={handlePointerLeave}
        onFocus={handleFocus}
        onBlur={handleBlur}
        onWheel={handleWheel}
        onClickCapture={handleClickCapture}
        {...props}
      >
        {count > 0 ? (
          <div
            id={stageId}
            data-slot="ring-carousel-stage"
            className={cn(
              "relative w-full overflow-hidden",
              count > 1 && "cursor-grab",
              dragging && "cursor-grabbing"
            )}
            style={{
              height: stageHeight,
              perspective: `${safePerspective}px`,
              perspectiveOrigin: "50% 50%",
            }}
          >
            <div
              data-slot="ring-carousel-ring"
              className="preserve-3d absolute left-1/2 top-1/2"
              style={{
                width: effectiveWidth,
                height: effectiveHeight,
                marginLeft: -effectiveWidth / 2,
                marginTop: -effectiveHeight / 2,
              }}
            >
              {items.map((item, slideIndex) => {
                const isActive = slideIndex === activeIndex;
                const visual = getSlideVisual(
                  slideIndex,
                  renderPosition,
                  count,
                  radius,
                  perspectiveCompensation,
                  reducedMotion,
                  activeIndex
                );
                const label = labels?.[slideIndex];
                const slideLabel = label
                  ? `${label} (${slideIndex + 1} of ${count})`
                  : `${slideIndex + 1} of ${count}`;

                return (
                  <div
                    key={slideIndex}
                    ref={(node) => {
                      slideRefs.current[slideIndex] = node;
                    }}
                    role="group"
                    aria-roledescription="slide"
                    aria-label={slideLabel}
                    aria-hidden={isActive ? undefined : true}
                    tabIndex={isActive ? 0 : -1}
                    {...(isActive ? {} : { inert: true as const })}
                    data-slot="ring-carousel-slide"
                    data-index={slideIndex}
                    data-active={isActive ? "true" : "false"}
                    className="backface-hidden absolute inset-0 rounded-[var(--radius-xl)] outline-none focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-foreground"
                    style={{
                      transform: visual.transform,
                      opacity: visual.opacity,
                      zIndex: visual.zIndex,
                      visibility: visual.visibility,
                      pointerEvents: isActive ? "auto" : "none",
                    }}
                  >
                    {item}
                  </div>
                );
              })}
            </div>
          </div>
        ) : null}

        {showControls && count > 1 ? (
          <div
            data-slot="ring-carousel-controls"
            className="mt-2 flex flex-wrap items-center justify-center gap-x-2 gap-y-2"
          >
            <button
              type="button"
              aria-label="Previous slide"
              aria-controls={stageId}
              data-ring-control="true"
              onClick={() => navigate(-1, null)}
              className={cn(
                "inline-flex size-10 shrink-0 cursor-pointer items-center justify-center rounded-full border border-line bg-surface text-foreground shadow-xs transition-colors duration-fast ease-standard hover:bg-soft motion-reduce:transition-none",
                focusRing
              )}
            >
              <ChevronLeft className="size-4" aria-hidden="true" />
            </button>

            <div
              role="group"
              aria-label="Choose slide"
              className="flex flex-wrap items-center justify-center gap-0.5"
            >
              {items.map((_, dotIndex) => {
                const isActive = dotIndex === activeIndex;
                const label = labels?.[dotIndex];
                const dotLabel = label
                  ? `Go to slide ${dotIndex + 1} of ${count}: ${label}`
                  : `Go to slide ${dotIndex + 1} of ${count}`;

                return (
                  <button
                    key={dotIndex}
                    ref={(node) => {
                      dotRefs.current[dotIndex] = node;
                    }}
                    type="button"
                    aria-label={dotLabel}
                    aria-controls={stageId}
                    aria-current={isActive ? "true" : undefined}
                    tabIndex={isActive ? 0 : -1}
                    data-ring-dot="true"
                    data-active={isActive ? "true" : "false"}
                    onClick={() =>
                      goTo(dotIndex, "dot")
                    }
                    className={cn(
                      "group inline-flex size-7 shrink-0 cursor-pointer items-center justify-center rounded-full",
                      focusRing
                    )}
                  >
                    <span
                      aria-hidden="true"
                      className={cn(
                        "block rounded-full transition-all duration-base ease-standard motion-reduce:transition-none",
                        isActive
                          ? "h-1.5 w-4 bg-foreground"
                          : "size-1.5 bg-line-strong group-hover:bg-muted"
                      )}
                    />
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              aria-label="Next slide"
              aria-controls={stageId}
              data-ring-control="true"
              onClick={() => navigate(1, null)}
              className={cn(
                "inline-flex size-10 shrink-0 cursor-pointer items-center justify-center rounded-full border border-line bg-surface text-foreground shadow-xs transition-colors duration-fast ease-standard hover:bg-soft motion-reduce:transition-none",
                focusRing
              )}
            >
              <ChevronRight className="size-4" aria-hidden="true" />
            </button>
          </div>
        ) : null}

        <span aria-live="polite" aria-atomic="true" className="sr-only">
          {count > 0
            ? `Slide ${activeIndex + 1} of ${count}${
                labels?.[activeIndex] ? `: ${labels[activeIndex]}` : ""
              }`
            : ""}
        </span>
      </div>
    );
  }
);

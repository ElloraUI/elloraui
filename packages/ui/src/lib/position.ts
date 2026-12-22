import * as React from "react";

/**
 * Floating positioning — a tiny, dependency-free anchored popover engine.
 *
 * Everything we surface (Tooltip, Popover, HoverCard, DropdownMenu,
 * Menubar) uses this: given an anchored element it measures the content and
 * the viewport, picks a placement that fits, and re-measures on scroll and
 * resize. No popper library, no layout thrash while idle.
 */

export type FloatingPlacement =
  | "top"
  | "top-start"
  | "top-end"
  | "bottom"
  | "bottom-start"
  | "bottom-end"
  | "left"
  | "left-start"
  | "left-end"
  | "right"
  | "right-start"
  | "right-end";

type Side = "top" | "bottom" | "left" | "right";
type Align = "start" | "center" | "end";

export interface UseFloatingOptions {
  open: boolean;
  anchorRef: React.RefObject<HTMLElement | null>;
  contentRef: React.RefObject<HTMLElement | null>;
  placement?: FloatingPlacement;
  /** Gap between the anchor and the content. */
  offset?: number;
  /** Padding kept from the viewport edges when sliding back into view. */
  viewportPadding?: number;
  /** Flip to the opposite side when the preferred side is off-screen. */
  flip?: boolean;
}

export interface FloatingResult {
  /** Position the content at these coordinates (CSS px). */
  left: number;
  top: number;
  /** The placement actually used after flipping. */
  placement: FloatingPlacement;
}

function sideOf(placement: FloatingPlacement): Side {
  return placement.split("-")[0] as Side;
}

function opposite(placement: FloatingPlacement): FloatingPlacement {
  const side = sideOf(placement);
  const alt: Side =
    side === "top"
      ? "bottom"
      : side === "bottom"
        ? "top"
        : side === "left"
          ? "right"
          : "left";
  return placement.replace(side, alt) as FloatingPlacement;
}

interface Rect {
  left: number;
  top: number;
  width: number;
  height: number;
}

/** Where the content's top-left corner lands for a side + alignment. */
function anchorPoint(
  side: Side,
  align: Align,
  anchor: Rect,
  content: Rect
): { x: number; y: number } {
  if (side === "top" || side === "bottom") {
    const x =
      align === "start"
        ? anchor.left
        : align === "end"
          ? anchor.left + anchor.width - content.width
          : anchor.left + anchor.width / 2 - content.width / 2;
    const y =
      side === "bottom" ? anchor.top + anchor.height : anchor.top - content.height;
    return { x, y };
  }

  const y =
    align === "start"
      ? anchor.top
      : align === "end"
        ? anchor.top + anchor.height - content.height
        : anchor.top + anchor.height / 2 - content.height / 2;
  const x =
    side === "right" ? anchor.left + anchor.width : anchor.left - content.width;
  return { x, y };
}

function fits(
  rect: Rect,
  viewport: { width: number; height: number },
  pad: number
): boolean {
  return (
    rect.left >= pad &&
    rect.left + rect.width <= viewport.width - pad &&
    rect.top >= pad &&
    rect.top + rect.height <= viewport.height - pad
  );
}

function slideIntoView(
  rect: Rect,
  viewport: { width: number; height: number },
  pad: number
): Rect {
  const maxX = Math.max(pad, viewport.width - rect.width - pad);
  const maxY = Math.max(pad, viewport.height - rect.height - pad);
  return {
    ...rect,
    left: Math.min(Math.max(rect.left, pad), maxX),
    top: Math.min(Math.max(rect.top, pad), maxY),
  };
}

export interface FloatingPlacementInput {
  /** Anchor rectangle in viewport coordinates. */
  anchor: Rect;
  /** Floating element size. */
  content: { width: number; height: number };
  /** Viewport size in CSS pixels. */
  viewport: { width: number; height: number };
  /** Preferred placement before collision flipping. */
  placement?: FloatingPlacement;
  /** Gap between the anchor and the content. */
  offset?: number;
  /** Padding kept from the viewport edges when sliding back into view. */
  viewportPadding?: number;
  /** Flip to the opposite side when the preferred side is off-screen. */
  flip?: boolean;
}

export interface FloatingPlacementResult extends FloatingResult {
  /** Final rectangle (before rounding) in viewport coordinates. */
  rect: Rect;
}

/**
 * Pure placement solver: pick a side (flipping when the preferred side does
 * not fit), clamp the result inside the viewport and apply the gap.
 * `useFloating` and origin-aware overlays both build on this.
 */
export function computeFloatingPosition({
  anchor,
  content,
  viewport,
  placement = "bottom",
  offset = 8,
  viewportPadding = 8,
  flip = true,
}: FloatingPlacementInput): FloatingPlacementResult {
  const side = sideOf(placement);
  const parts = placement.split("-");
  const align: Align = parts.length === 2 ? (parts[1] as Align) : "center";

  let used = placement;
  const contentRect: Rect = {
    left: 0,
    top: 0,
    width: content.width,
    height: content.height,
  };
  const point = anchorPoint(side, align, anchor, contentRect);
  let rect: Rect = {
    left: point.x,
    top: point.y,
    width: content.width,
    height: content.height,
  };

  if (flip && !fits(rect, viewport, viewportPadding)) {
    const flipped = opposite(used);
    const altPoint = anchorPoint(sideOf(flipped), align, anchor, contentRect);
    const altRect: Rect = {
      left: altPoint.x,
      top: altPoint.y,
      width: content.width,
      height: content.height,
    };
    if (fits(altRect, viewport, viewportPadding)) {
      used = flipped;
      rect = altRect;
    }
  }

  if (flip) {
    rect = slideIntoView(rect, viewport, viewportPadding);
  }

  const usedSide = sideOf(used);
  if (usedSide === "top") rect = { ...rect, top: rect.top - offset };
  else if (usedSide === "bottom") rect = { ...rect, top: rect.top + offset };
  else if (usedSide === "left") rect = { ...rect, left: rect.left - offset };
  else rect = { ...rect, left: rect.left + offset };

  return {
    left: Math.round(rect.left),
    top: Math.round(rect.top),
    placement: used,
    rect,
  };
}

/**
 * Position a fixed element relative to its anchor. Recall `result` from the
 * hook and pass its `left`/`top` to the content. Recomputes on scroll,
 * resize and window size change.
 */
export function useFloating({
  open,
  anchorRef,
  contentRef,
  placement = "bottom",
  offset = 8,
  viewportPadding = 8,
  flip = true,
}: UseFloatingOptions): FloatingResult | null {
  const options = React.useRef({ placement, offset, viewportPadding, flip });
  options.current = { placement, offset, viewportPadding, flip };

  const [result, setResult] = React.useState<FloatingResult | null>(null);

  React.useEffect(() => {
    if (!open) {
      setResult(null);
      return;
    }

    let raf: number | null = null;
    let dispose: (() => void) | null = null;

    const measure = () => {
      const anchor = anchorRef.current;
      const content = contentRef.current;
      if (!anchor || !content) return false;
      const anchorRect = anchor.getBoundingClientRect();
      const contentRect = content.getBoundingClientRect();
      const viewport = { width: window.innerWidth, height: window.innerHeight };
      const { placement, offset: gap, viewportPadding: pad, flip: doFlip } =
        options.current;

      const solved = computeFloatingPosition({
        anchor: {
          left: anchorRect.left,
          top: anchorRect.top,
          width: anchorRect.width,
          height: anchorRect.height,
        },
        content: { width: contentRect.width, height: contentRect.height },
        viewport,
        placement,
        offset: gap,
        viewportPadding: pad,
        flip: doFlip,
      });

      setResult({
        left: solved.left,
        top: solved.top,
        placement: solved.placement,
      });
      return true;
    };

    const connect = () => {
      if (!measure()) return false;
      const onMove = () => measure();
      window.addEventListener("scroll", onMove, true);
      window.addEventListener("resize", onMove);
      const anchor = anchorRef.current;
      const content = contentRef.current;
      let observer: ResizeObserver | null = null;
      if (typeof ResizeObserver !== "undefined") {
        observer = new ResizeObserver(onMove);
        if (anchor) observer.observe(anchor);
        if (content) observer.observe(content);
      }
      dispose = () => {
        window.removeEventListener("scroll", onMove, true);
        window.removeEventListener("resize", onMove);
        observer?.disconnect();
      };
      return true;
    };

    // Portal-rendered content mounts one commit after `open` flips, so retry
    // on the next frame until both anchors exist in the DOM.
    if (!connect()) {
      const wait = () => {
        if (connect()) {
          raf = null;
          return;
        }
        raf = window.requestAnimationFrame(wait);
      };
      raf = window.requestAnimationFrame(wait);
    }

    return () => {
      if (raf !== null) window.cancelAnimationFrame(raf);
      dispose?.();
    };
  }, [open, anchorRef, contentRef]);

  return result;
}

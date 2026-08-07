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
    const anchor = anchorRef.current;
    const content = contentRef.current;

    if (!open || !anchor || !content) {
      setResult(null);
      return;
    }

    const measure = () => {
      const anchorRect = anchor.getBoundingClientRect();
      const contentRect = content.getBoundingClientRect();
      const viewport = { width: window.innerWidth, height: window.innerHeight };
      const { placement, offset: gap, viewportPadding: pad, flip: doFlip } = options.current;

      const side = sideOf(placement);
      const align: Align =
        placement.split("-").length === 2
          ? (placement.split("-")[1] as Align)
          : "center";

      let used = placement;
      const point = anchorPoint(side, align, anchorRect, contentRect);
      let rect: Rect = {
        left: point.x,
        top: point.y,
        width: contentRect.width,
        height: contentRect.height,
      };

      if (doFlip && !fits(rect, viewport, pad)) {
        const flipped = opposite(used);
        const altPoint = anchorPoint(sideOf(flipped), align, anchorRect, contentRect);
        const altRect: Rect = {
          left: altPoint.x,
          top: altPoint.y,
          width: contentRect.width,
          height: contentRect.height,
        };
        if (fits(altRect, viewport, pad)) {
          used = flipped;
          rect = altRect;
        }
      }

      if (doFlip) {
        rect = slideIntoView(rect, viewport, pad);
      }

      // Apply the gap along the placement axis.
      const usedSide = sideOf(used);
      if (usedSide === "top") rect = { ...rect, top: rect.top - gap };
      else if (usedSide === "bottom") rect = { ...rect, top: rect.top + gap };
      else if (usedSide === "left") rect = { ...rect, left: rect.left - gap };
      else rect = { ...rect, left: rect.left + gap };

      setResult({
        left: Math.round(rect.left),
        top: Math.round(rect.top),
        placement: used,
      });
    };

    measure();

    const onMove = () => measure();
    window.addEventListener("scroll", onMove, true);
    window.addEventListener("resize", onMove);

    return () => {
      window.removeEventListener("scroll", onMove, true);
      window.removeEventListener("resize", onMove);
    };
  }, [open, anchorRef, contentRef]);

  return result;
}

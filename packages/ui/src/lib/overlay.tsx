import * as React from "react";

import { createPortal } from "react-dom";

import { cn } from "./cn";
import { safeDuration, usePrefersReducedMotion } from "./motion";
import { isAriaDisabled } from "./a11y";

/**
 * Overlay internals — the shared plumbing behind Dialog, Drawer, Sheet,
 * Popover, Tooltip, HoverCard, DropdownMenu and Menubar. Everything that
 * floats above the page (portals, scroll lock, Escape, click-outside,
 * focus management) lives here exactly once.
 */

/** SSR-safe portal: renders nothing on the server, then portals to <body>. */
export function Portal({ children }: { children: React.ReactNode }) {
  const [mounted, setMounted] = React.useState(false);

  React.useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) {
    return null;
  }

  return createPortal(children, document.body);
}

/**
 * Lock page scroll while an overlay is open. The page keeps its width so
 * nothing shifts under the overlay.
 */
export function useScrollLock(open: boolean): void {
  React.useEffect(() => {
    if (!open) {
      return;
    }

    const body = document.body;
    const previousOverflow = body.style.overflow;
    const previousPaddingRight = body.style.paddingRight;
    const viewportWidth = window.innerWidth;
    const clientWidth = document.documentElement.clientWidth;
    const scrollbarWidth = viewportWidth - clientWidth;

    body.style.overflow = "hidden";

    // Compensate for the removed scrollbar so the page does not shift sideways.
    // Guard against jsdom (clientWidth 0) and overlay scrollbars (width 0).
    if (scrollbarWidth > 0 && scrollbarWidth <= 48) {
      const computedPadding = Number.parseFloat(
        window.getComputedStyle(body).paddingRight
      );
      const basePadding = Number.isFinite(computedPadding) ? computedPadding : 0;
      body.style.paddingRight = `${basePadding + scrollbarWidth}px`;
    }

    return () => {
      body.style.overflow = previousOverflow;
      body.style.paddingRight = previousPaddingRight;
    };
  }, [open]);
}

/** Close on Escape — the universal overlay dismissal contract. */
export function useEscapeKey(
  open: boolean,
  onOpenChange: (open: boolean) => void,
  enabled = true
): void {
  React.useEffect(() => {
    if (!open || !enabled) {
      return;
    }

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.stopPropagation();
        onOpenChange(false);
      }
    };

    document.addEventListener("keydown", onKeyDown, true);

    return () => document.removeEventListener("keydown", onKeyDown, true);
  }, [open, onOpenChange, enabled]);
}

/** Callback when a pointer press lands outside the tracked element. */
export function useClickOutside(
  ref: React.RefObject<HTMLElement | null>,
  onOutside: () => void,
  enabled = true
): void {
  const handler = React.useRef(onOutside);
  handler.current = onOutside;

  React.useEffect(() => {
    if (!enabled) {
      return;
    }

    const onPointerDown = (event: PointerEvent) => {
      if (!ref.current?.contains(event.target as Node)) {
        handler.current();
      }
    };

    // Capture phase so overlays close even when the press starts inside a
    // child overlay (e.g. tooltip inside a dialog).
    document.addEventListener("pointerdown", onPointerDown, true);

    return () => document.removeEventListener("pointerdown", onPointerDown, true);
  }, [ref, enabled]);
}

/**
 * Keep keyboard focus inside the overlay while it is open. Tab cycles
 * through focusable nodes; nothing leaks to the page behind.
 */
export function useFocusTrap(
  ref: React.RefObject<HTMLElement | null>,
  active: boolean
): void {
  React.useEffect(() => {
    if (!active) {
      return;
    }

    let container: HTMLElement | null = null;
    let listenerAttached = false;
    let observer: MutationObserver | null = null;

    const query = (): HTMLElement[] => {
      if (!container) return [];

      return Array.from(
        container.querySelectorAll<HTMLElement>(
          'a[href], button:not([disabled]), textarea, input, select, [tabindex]:not([tabindex="-1"])'
        )
      ).filter((node) => {
        if (isAriaDisabled(node.getAttribute("aria-disabled"))) return false;
        const style = getComputedStyle(node);
        if (style.display === "none" || style.visibility === "hidden") {
          return false;
        }
        // Browsers report layout boxes; jsdom reports none at all. When the
        // document has no layout viewport, fall back to computed styles so
        // keyboard tests can still exercise the trap.
        if (node.getClientRects().length > 0) return true;
        return document.documentElement.clientWidth === 0;
      });
    };

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "Tab") {
        return;
      }

      const focusables = query();
      if (focusables.length === 0) {
        event.preventDefault();
        return;
      }

      const first = focusables[0];
      const last = focusables[focusables.length - 1];
      const active = document.activeElement;

      if (!container?.contains(active)) {
        event.preventDefault();
        (event.shiftKey ? last : first).focus();
      } else if (event.shiftKey && active === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && active === last) {
        event.preventDefault();
        first.focus();
      }
    };

    const connect = (node: HTMLElement) => {
      container = node;
      document.addEventListener("keydown", onKeyDown, true);
      listenerAttached = true;

      // Send focus into the overlay once its portal content has mounted.
      const activeElement = document.activeElement;
      if (!container.contains(activeElement)) {
        (query()[0] ?? container).focus();
      }
    };

    if (ref.current) {
      connect(ref.current);
    } else {
      // Portals mount their DOM a tick after DialogContent renders.
      observer = new MutationObserver(() => {
        if (ref.current) {
          observer?.disconnect();
          observer = null;
          connect(ref.current);
        }
      });
      observer.observe(document.body, { childList: true, subtree: true });
    }

    return () => {
      observer?.disconnect();
      if (listenerAttached) {
        document.removeEventListener("keydown", onKeyDown, true);
      }
    };
  }, [ref, active]);
}

/** Return focus to the trigger element when the overlay closes. */
export function useReturnFocus(open: boolean): React.MutableRefObject<HTMLElement | null> {
  const returnRef = React.useRef<HTMLElement | null>(null);

  React.useEffect(() => {
    if (open) {
      returnRef.current = document.activeElement as HTMLElement | null;
    } else if (returnRef.current) {
      returnRef.current.focus();
      returnRef.current = null;
    }
  }, [open]);

  return returnRef;
}

/** Shared ARIA contract for modal overlays. */
export function useOverlayId(prefix = "ellora"): string {
  const generated = React.useId();
  return `${prefix}-${generated.replace(/[:]/g, "")}`;
}

export interface BackdropProps
  extends React.HTMLAttributes<HTMLDivElement> {
  /** Fades the backdrop in over the duration of the overlay. */
  show?: boolean;
}

/**
 * Dimmed backdrop behind modals. Rendered through a portal by the parent.
 * Motion collapses under `prefers-reduced-motion`.
 */
export function Backdrop({ className, show = true, ...props }: BackdropProps) {
  const prefersReduced = usePrefersReducedMotion();

  return (
    <div
      aria-hidden="true"
      className={cn(
        "fixed inset-0 z-overlay bg-foreground/45",
        show && !prefersReduced && "animate-fade-in",
        className
      )}
      {...props}
    />
  );
}

export type OverlaySurfaceProps = React.HTMLAttributes<HTMLDivElement>;

/**
 * Floating surface base — the positioned container every popover-style
 * overlay renders into. Positioning is applied by `useFloating` (lib/position)
 * via `style.left/top`.
 */
export const OverlaySurface = React.forwardRef<
  HTMLDivElement,
  OverlaySurfaceProps
>(function OverlaySurface({ className, ...props }, ref) {
  return (
    <div
      ref={ref}
      className={cn(
        "fixed left-0 top-0 z-popover origin-[var(--floating-origin,center)]",
        "rounded-lg border border-line bg-surface shadow-lg",
        "animate-scale-in",
        className
      )}
      {...props}
    />
  );
});

/** Transition helpers shared by modal overlays (Dialog/Drawer/Sheet). */
export function useModalTransition(open: boolean) {
  const prefersReduced = usePrefersReducedMotion();
  const [mounted, setMounted] = React.useState(open);

  React.useEffect(() => {
    if (open) {
      setMounted(true);
    } else if (mounted) {
      const timer = window.setTimeout(() => setMounted(false), safeDuration(180));
      return () => window.clearTimeout(timer);
    }
  }, [open, mounted]);

  return {
    mounted,
    /** True once the open state is stable (used to gate entrance effects). */
    shouldAnimate: open,
    prefersReduced,
  };
}

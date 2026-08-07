import * as React from "react";

import { useControllableState, useLabelId } from "../lib/a11y";
import { Portal, OverlaySurface, useEscapeKey } from "../lib/overlay";
import { useFloating, type FloatingPlacement } from "../lib/position";
import { safeDuration } from "../lib/motion";

/**
 * Tooltip — a delayed hint on hover and keyboard focus.
 *
 * Wraps a single child (often an IconButton) and layers `aria-describedby`
 * for assistive tech. Content is decorative for sighted users, so the hint
 * must restate what the trigger already conveys.
 */

export interface TooltipProps {
  children: React.ReactElement;
  /** The hint text / content shown in the tooltip. */
  content: React.ReactNode;
  placement?: FloatingPlacement;
  offset?: number;
  /** Milliseconds before showing on hover. Pessimistic = fewer flickers. */
  openDelay?: number;
  /** Milliseconds before hiding once the pointer leaves. */
  closeDelay?: number;
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
}

export function Tooltip({
  children,
  content,
  placement = "top",
  offset = 6,
  openDelay = 450,
  closeDelay = 80,
  open,
  defaultOpen = false,
  onOpenChange,
}: TooltipProps) {
  const [isOpen, setIsOpen] = useControllableState<boolean>({
    value: open,
    defaultValue: defaultOpen,
    onChange: onOpenChange,
    name: "Tooltip",
  });

  const triggerRef = React.useRef<HTMLElement | null>(null);
  const contentRef = React.useRef<HTMLDivElement | null>(null);
  const tooltipId = useLabelId(undefined, "ellora-tooltip");

  const openTimer = React.useRef<number | null>(null);
  const closeTimer = React.useRef<number | null>(null);

  const clearTimers = () => {
    if (openTimer.current) window.clearTimeout(openTimer.current);
    if (closeTimer.current) window.clearTimeout(closeTimer.current);
    openTimer.current = null;
    closeTimer.current = null;
  };

  React.useEffect(() => clearTimers, []);

  const show = React.useCallback((withDelay: boolean) => {
    clearTimers();
    if (withDelay) {
      openTimer.current = window.setTimeout(() => setIsOpen(true), safeDuration(openDelay));
    } else {
      setIsOpen(true);
    }
  }, [openDelay, setIsOpen]);

  const hide = React.useCallback(() => {
    clearTimers();
    closeTimer.current = window.setTimeout(() => setIsOpen(false), safeDuration(closeDelay));
  }, [closeDelay, setIsOpen]);

  // Keyboard focus is immediate — no delay so SR users aren't left waiting.
  const onFocus = () => show(false);
  const onBlur = () => hide();

  const result = useFloating({
    open: isOpen,
    anchorRef: triggerRef,
    contentRef,
    placement,
    offset,
    viewportPadding: 8,
    flip: true,
  });

  useEscapeKey(isOpen, setIsOpen);

  React.useEffect(() => {
    if (!isOpen) return;

    const onScroll = () => hide();
    window.addEventListener("scroll", onScroll, true);
    return () => window.removeEventListener("scroll", onScroll, true);
    // hide() is recreated when closeDelay changes; re-attaching is harmless.
  }, [isOpen, hide]);

  interface TriggerElementProps {
    ref?: React.Ref<HTMLElement>;
    "aria-describedby"?: string;
    onMouseEnter?: React.MouseEventHandler;
    onMouseLeave?: React.MouseEventHandler;
    onFocus?: React.FocusEventHandler;
    onBlur?: React.FocusEventHandler;
  }

  const originalRef = (
    (children.props as unknown as { ref?: React.Ref<HTMLElement> }).ref
  );

  const setTriggerRef = (node: HTMLElement | null) => {
    triggerRef.current = node;
    if (typeof originalRef === "function") originalRef(node);
    else if (originalRef && "current" in originalRef) {
      (originalRef as React.MutableRefObject<HTMLElement | null>).current = node;
    }
  };

  const originalProps = children.props as unknown as TriggerElementProps;

  const cloned = React.isValidElement(children)
    ? React.cloneElement(
        children as React.ReactElement<TriggerElementProps>,
        {
          ref: setTriggerRef,
          "aria-describedby": isOpen ? tooltipId : undefined,
          onMouseEnter: (event: React.MouseEvent) => {
            originalProps.onMouseEnter?.(event);
            show(true);
          },
          onMouseLeave: (event: React.MouseEvent) => {
            originalProps.onMouseLeave?.(event);
            hide();
          },
          onFocus: (event: React.FocusEvent) => {
            originalProps.onFocus?.(event);
            onFocus();
          },
          onBlur: (event: React.FocusEvent) => {
            originalProps.onBlur?.(event);
            onBlur();
          },
        }
      )
    : children;

  return (
    <>
      {cloned}
      {isOpen ? (
        <Portal>
          <OverlaySurface
            ref={contentRef}
            role="tooltip"
            id={tooltipId}
            style={{
              left: result?.left ?? 0,
              top: result?.top ?? 0,
              visibility: result ? "visible" : "hidden",
              pointerEvents: result ? "none" : "none",
            }}
            className="rounded-md border-transparent bg-foreground px-2.5 py-1.5 text-xs font-medium text-background shadow-lg"
          >
            {content}
          </OverlaySurface>
        </Portal>
      ) : null}
    </>
  );
}
import * as React from "react";

import { useControllableState, useLabelId } from "../lib/a11y";
import { Portal, OverlaySurface, useEscapeKey } from "../lib/overlay";
import { useFloating, type FloatingPlacement } from "../lib/position";
import { cn } from "../lib/cn";
import { safeDuration } from "../lib/motion";

/**
 * HoverCard — a rich preview that appears when the pointer lingers.
 *
 * Unlike a Tooltip, the card is interactive: it stays open while the
 * pointer is over either the trigger or the card itself, and it can
 * contain links and controls.
 */

export interface HoverCardProps {
  children: React.ReactElement;
  /** Card content shown on hover / focus. */
  content: React.ReactNode;
  placement?: FloatingPlacement;
  offset?: number;
  openDelay?: number;
  closeDelay?: number;
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  className?: string;
}

export function HoverCard({
  children,
  content,
  placement = "bottom",
  offset = 8,
  openDelay = 350,
  closeDelay = 120,
  open,
  defaultOpen = false,
  onOpenChange,
  className,
}: HoverCardProps) {
  const [isOpen, setIsOpen] = useControllableState<boolean>({
    value: open,
    defaultValue: defaultOpen,
    onChange: onOpenChange,
    name: "HoverCard",
  });

  const triggerRef = React.useRef<HTMLElement | null>(null);
  const contentRef = React.useRef<HTMLDivElement | null>(null);
  const cardId = useLabelId(undefined, "ellora-hover-card");

  const hovering = React.useRef(false);
  const openTimer = React.useRef<number | null>(null);
  const closeTimer = React.useRef<number | null>(null);

  const clearTimers = () => {
    if (openTimer.current) window.clearTimeout(openTimer.current);
    if (closeTimer.current) window.clearTimeout(closeTimer.current);
    openTimer.current = null;
    closeTimer.current = null;
  };

  React.useEffect(() => clearTimers, []);

  const scheduleOpen = React.useCallback(() => {
    clearTimers();
    openTimer.current = window.setTimeout(
      () => setIsOpen(true),
      safeDuration(openDelay)
    );
  }, [openDelay, setIsOpen]);

  const scheduleClose = React.useCallback(() => {
    if (hovering.current) return;
    clearTimers();
    closeTimer.current = window.setTimeout(
      () => setIsOpen(false),
      safeDuration(closeDelay)
    );
  }, [closeDelay, setIsOpen]);

  const enterCard = React.useCallback(() => {
    clearTimers();
    hovering.current = true;
    setIsOpen(true);
  }, [setIsOpen]);

  const leaveTrigger = React.useCallback(() => {
    hovering.current = false;
    scheduleClose();
  }, [scheduleClose]);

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

  const originalRef = (children.props as unknown as { ref?: React.Ref<HTMLElement> }).ref;

  const setTriggerRef = (node: HTMLElement | null) => {
    triggerRef.current = node;
    if (typeof originalRef === "function") originalRef(node);
    else if (originalRef && "current" in originalRef) {
      (originalRef as React.MutableRefObject<HTMLElement | null>).current = node;
    }
  };

  const originalProps = children.props as unknown as {
    onMouseEnter?: React.MouseEventHandler;
    onMouseLeave?: React.MouseEventHandler;
    onFocus?: React.FocusEventHandler;
    onBlur?: React.FocusEventHandler;
    "aria-describedby"?: string;
  };

  const cloned = React.isValidElement(children)
    ? React.cloneElement(
        children as React.ReactElement<{
          ref?: React.Ref<HTMLElement>;
          "aria-describedby"?: string;
          onMouseEnter?: React.MouseEventHandler;
          onMouseLeave?: React.MouseEventHandler;
          onFocus?: React.FocusEventHandler;
          onBlur?: React.FocusEventHandler;
        }>,
        {
          ref: setTriggerRef,
          "aria-describedby": isOpen ? cardId : undefined,
          onMouseEnter: (event: React.MouseEvent) => {
            originalProps.onMouseEnter?.(event);
            scheduleOpen();
          },
          onMouseLeave: (event: React.MouseEvent) => {
            originalProps.onMouseLeave?.(event);
            leaveTrigger();
          },
          onFocus: (event: React.FocusEvent) => {
            originalProps.onFocus?.(event);
            clearTimers();
            setIsOpen(true);
          },
          onBlur: (event: React.FocusEvent) => {
            originalProps.onBlur?.(event);
            scheduleClose();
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
            role="dialog"
            aria-describedby={undefined}
            data-hover-card={cardId}
            style={{
              left: result?.left ?? 0,
              top: result?.top ?? 0,
              visibility: result ? "visible" : "hidden",
              pointerEvents: result ? "auto" : "none",
            }}
            onMouseEnter={enterCard}
            onMouseLeave={scheduleClose}
            onFocus={enterCard}
            onBlur={scheduleClose}
            className={cn("w-72 p-4", className)}
          >
            {content}
          </OverlaySurface>
        </Portal>
      ) : null}
    </>
  );
}
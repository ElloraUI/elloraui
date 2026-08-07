"use client";
import * as React from "react";

import { useControllableState } from "../lib/a11y";
import { Portal, OverlaySurface, useEscapeKey } from "../lib/overlay";
import { useFloating, type FloatingPlacement } from "../lib/position";
import { cn } from "../lib/cn";

/**
 * Popover — a click-anchored panel. Ideal for filters, mini forms and
 * inline settings. Floats with flip/slide, closes on Escape or outside tap.
 *
 * ```
 * <Popover>
 *   <PopoverTrigger asChild><Button>Open</Button></PopoverTrigger>
 *   <PopoverContent>…</PopoverContent>
 * </Popover>
 * ```
 */

interface PopoverContextValue {
  open: boolean;
  setOpen: (open: boolean) => void;
  triggerRef: React.RefObject<HTMLElement | null>;
  contentRef: React.RefObject<HTMLDivElement | null>;
}

const PopoverCtx = React.createContext<PopoverContextValue | null>(null);

function usePopover(name: string): PopoverContextValue {
  const ctx = React.useContext(PopoverCtx);
  if (!ctx) throw new Error(`<${name}> must be used inside <Popover>.`);
  return ctx;
}

export interface PopoverProps {
  children: React.ReactNode;
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
}

export function Popover({
  children,
  open,
  defaultOpen = false,
  onOpenChange,
}: PopoverProps) {
  const [isOpen, setIsOpen] = useControllableState<boolean>({
    value: open,
    defaultValue: defaultOpen,
    onChange: onOpenChange,
    name: "Popover",
  });

  const triggerRef = React.useRef<HTMLElement | null>(null);
  const contentRef = React.useRef<HTMLDivElement | null>(null);

  const ctx = React.useMemo<PopoverContextValue>(
    () => ({ open: isOpen, setOpen: setIsOpen, triggerRef, contentRef }),
    [isOpen, setIsOpen]
  );

  return <PopoverCtx.Provider value={ctx}>{children}</PopoverCtx.Provider>;
}

export interface PopoverTriggerProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  /** Merge trigger props onto an existing element. */
  asChild?: boolean;
}

export function PopoverTrigger({
  className,
  asChild,
  children,
  ...props
}: PopoverTriggerProps) {
  const { open, setOpen, triggerRef } = usePopover("PopoverTrigger");

  const classes = cn("focus-ring-outline", className);

  if (asChild && React.isValidElement(children)) {
    const child = children as React.ReactElement<{
      className?: string;
      onClick?: React.MouseEventHandler;
      "aria-expanded"?: boolean;
      "aria-haspopup"?: "dialog" | boolean;
      ref?: React.Ref<HTMLElement>;
    }>;
    return React.cloneElement(child, {
      className: cn("focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-foreground", child.props.className, classes),
      "aria-expanded": open,
      "aria-haspopup": "dialog",
      onClick: (event: React.MouseEvent) => {
        child.props.onClick?.(event);
        setOpen(!open);
      },
      ref: (node: HTMLElement | null) => {
        triggerRef.current = node;
      },
    });
  }

  return (
    <button
      ref={triggerRef as React.RefObject<HTMLButtonElement>}
      type="button"
      aria-haspopup="dialog"
      aria-expanded={open}
      onClick={() => setOpen(!open)}
      className={cn(
        "inline-flex select-none items-center gap-1.5 rounded-md text-sm font-medium text-foreground",
        "outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-foreground",
        className
      )}
      {...props}
    >
      {children}
    </button>
  );
}

export interface PopoverContentProps
  extends React.HTMLAttributes<HTMLDivElement> {
  placement?: FloatingPlacement;
  offset?: number;
}

export function PopoverContent({
  className,
  placement = "bottom",
  offset = 8,
  children,
  ...props
}: PopoverContentProps) {
  const { open, setOpen, triggerRef, contentRef } = usePopover(
    "PopoverContent"
  );

  const result = useFloating({
    open,
    anchorRef: triggerRef,
    contentRef,
    placement,
    offset,
    viewportPadding: 8,
    flip: true,
  });

  useEscapeKey(open, setOpen);

  React.useEffect(() => {
    if (!open) return;

    const onPointerDown = (event: PointerEvent) => {
      const target = event.target as Node;
      if (
        !contentRef.current?.contains(target) &&
        !triggerRef.current?.contains(target)
      ) {
        setOpen(false);
      }
    };

    document.addEventListener("pointerdown", onPointerDown, true);
    return () => document.removeEventListener("pointerdown", onPointerDown, true);
  }, [open, contentRef, triggerRef, setOpen]);

  if (!open) return null;

  return (
    <Portal>
      <OverlaySurface
        ref={contentRef}
        role="dialog"
        style={{
          left: result?.left ?? 0,
          top: result?.top ?? 0,
          visibility: result ? "visible" : "hidden",
          pointerEvents: result ? "auto" : "none",
        }}
        className={cn("w-72 p-4", className)}
        {...props}
      >
        {children}
      </OverlaySurface>
    </Portal>
  );
}
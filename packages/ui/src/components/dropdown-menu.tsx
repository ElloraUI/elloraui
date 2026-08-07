"use client";
import * as React from "react";

import { useControllableState } from "../lib/a11y";
import { Portal, OverlaySurface, useEscapeKey } from "../lib/overlay";
import { useFloating, type FloatingPlacement } from "../lib/position";
import { useRovingFocus } from "../lib/menu";
import { cn } from "../lib/cn";
import { focusRingInset } from "../lib/focus-ring";

/**
 * DropdownMenu — an anchored menu of actions, fully keyboard driven.
 *
 * ```
 * <DropdownMenu>
 *   <DropdownMenuTrigger>Actions</DropdownMenuTrigger>
 *   <DropdownMenuContent>
 *     <DropdownMenuItem onSelect={…}>Copy</DropdownMenuItem>
 *     <DropdownMenuSeparator />
 *     <DropdownMenuItem variant="danger" onSelect={…}>Delete</DropdownMenuItem>
 *   </DropdownMenuContent>
 * </DropdownMenu>
 * ```
 */

interface DropdownContextValue {
  open: boolean;
  setOpen: (open: boolean) => void;
  triggerRef: React.RefObject<HTMLElement | null>;
  contentRef: React.RefObject<HTMLDivElement | null>;
}

const DropdownCtx = React.createContext<DropdownContextValue | null>(null);

function useDropdown(name: string): DropdownContextValue {
  const ctx = React.useContext(DropdownCtx);
  if (!ctx) throw new Error(`<${name}> must be used inside <DropdownMenu>.`);
  return ctx;
}

export interface DropdownMenuProps {
  children: React.ReactNode;
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
}

export function DropdownMenu({
  children,
  open,
  defaultOpen = false,
  onOpenChange,
}: DropdownMenuProps) {
  const [isOpen, setIsOpen] = useControllableState<boolean>({
    value: open,
    defaultValue: defaultOpen,
    onChange: onOpenChange,
    name: "DropdownMenu",
  });

  const triggerRef = React.useRef<HTMLElement | null>(null);
  const contentRef = React.useRef<HTMLDivElement | null>(null);

  const ctx = React.useMemo<DropdownContextValue>(
    () => ({ open: isOpen, setOpen: setIsOpen, triggerRef, contentRef }),
    [isOpen, setIsOpen]
  );

  return <DropdownCtx.Provider value={ctx}>{children}</DropdownCtx.Provider>;
}

export interface DropdownMenuTriggerProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  /** Merge trigger styling onto an existing element (IconButton, Button…). */
  asChild?: boolean;
}

export function DropdownMenuTrigger({
  className,
  asChild,
  children,
  ...props
}: DropdownMenuTriggerProps) {
  const { open, setOpen, triggerRef } = useDropdown("DropdownMenuTrigger");

  const classes = cn(
    "inline-flex select-none items-center gap-1.5 text-sm font-medium text-foreground",
    "rounded-md outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-foreground",
    className
  );

  const toggle = (event: { preventDefault: () => void }) => {
    event.preventDefault();
    setOpen(!open);
  };

  if (asChild && React.isValidElement(children)) {
    const child = children as React.ReactElement<{
      className?: string;
      onClick?: (e: React.MouseEvent) => void;
      onKeyDown?: (e: React.KeyboardEvent) => void;
      "aria-haspopup"?: "menu" | boolean;
      "aria-expanded"?: boolean;
      ref?: React.Ref<HTMLElement>;
    }>;
    return React.cloneElement(child, {
      className: cn(classes, child.props.className),
      "aria-haspopup": "menu",
      "aria-expanded": open,
      onClick: (event: React.MouseEvent) => {
        child.props.onClick?.(event);
        setOpen(!open);
      },
      onKeyDown: (event: React.KeyboardEvent) => {
        child.props.onKeyDown?.(event);
        if (event.key === "Enter" || event.key === " ") toggle(event);
      },
      ref: triggerRef as React.Ref<HTMLElement>,
    });
  }

  return (
    <button
      ref={triggerRef as React.Ref<HTMLButtonElement>}
      type="button"
      aria-haspopup="menu"
      aria-expanded={open}
      onClick={() => setOpen(!open)}
      onKeyDown={(event) => {
        if (event.key === "Enter" || event.key === " ") toggle(event);
      }}
      className={classes}
      {...props}
    >
      {children}
    </button>
  );
}

export interface DropdownMenuContentProps
  extends React.HTMLAttributes<HTMLDivElement> {
  /** Placement relative to the trigger. */
  placement?: FloatingPlacement;
  /** Horizontal alignment of the menu against the trigger. */
  align?: "start" | "center" | "end";
  /** Gap between trigger and menu. */
  offset?: number;
}

export function DropdownMenuContent({
  className,
  placement: placementProp,
  align = "center",
  offset = 6,
  children,
  ...props
}: DropdownMenuContentProps) {
  const { open, setOpen, triggerRef, contentRef } = useDropdown(
    "DropdownMenuContent"
  );

  const placement =
    placementProp ??
    (align === "center"
      ? "bottom"
      : align === "start"
        ? "bottom-start"
        : "bottom-end");

  const result = useFloating({
    open,
    anchorRef: triggerRef,
    contentRef,
    placement,
    offset,
    viewportPadding: 8,
    flip: true,
  });

  const { focusItem } = useRovingFocus({
    containerRef: contentRef,
    enabled: open,
    itemSelector: '[role="menuitem"]:not([disabled])',
    orientation: "vertical",
    onSelect: () => setOpen(false),
  });

  useEscapeKey(open, setOpen);

  React.useEffect(() => {
    if (!open) return;
    focusItem(0);
  }, [open, focusItem]);

  React.useEffect(() => {
    if (!open) return;

    const onPointerDown = (event: PointerEvent) => {
      const target = event.target as Node;
      const insideContent = contentRef.current?.contains(target);
      const insideTrigger = triggerRef.current?.contains(target);
      if (!insideContent && !insideTrigger) {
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
        role="menu"
        aria-orientation="vertical"
        style={{
          left: result?.left ?? 0,
          top: result?.top ?? 0,
          visibility: result ? "visible" : "hidden",
          pointerEvents: result ? "auto" : "none",
        }}
        className={cn("min-w-56 p-1.5", className)}
        {...props}
      >
        {children}
      </OverlaySurface>
    </Portal>
  );
}

export interface DropdownMenuItemProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  /** Action invoked when the item is chosen (click, Enter or Space). */
  onSelect?: () => void;
  variant?: "default" | "danger";
}

export function DropdownMenuItem({
  className,
  variant = "default",
  onSelect,
  children,
  ...props
}: DropdownMenuItemProps) {
  const { setOpen } = useDropdown("DropdownMenuItem");

  return (
    <button
      type="button"
      role="menuitem"
      tabIndex={-1}
      onClick={() => {
        onSelect?.();
        setOpen(false);
      }}
      className={cn(
        "flex w-full select-none items-center gap-2.5 rounded-md px-2.5 py-2 text-left text-sm font-medium",
        "transition-colors duration-fast",
        focusRingInset,
        variant === "danger"
          ? "text-danger hover:bg-danger/10"
          : "text-foreground hover:bg-soft",
        "disabled:pointer-events-none disabled:opacity-40",
        className
      )}
      {...props}
    >
      {children}
    </button>
  );
}

export function DropdownMenuLabel({
  className,
  ...props
}: React.HTMLAttributes<HTMLParagraphElement>) {
  return (
    <p
      aria-hidden="true"
      className={cn("px-2.5 pb-1 pt-1.5 text-xs font-medium text-faint", className)}
      {...props}
    />
  );
}

export function DropdownMenuSeparator({
  className,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      role="separator"
      aria-orientation="horizontal"
      className={cn("my-1.5 h-px bg-line", className)}
      {...props}
    />
  );
}

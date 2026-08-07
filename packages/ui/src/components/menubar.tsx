"use client";
import * as React from "react";

import { useControllableState } from "../lib/a11y";
import { Portal, OverlaySurface, useEscapeKey } from "../lib/overlay";
import { useFloating, type FloatingPlacement } from "../lib/position";
import { useRovingFocus } from "../lib/menu";
import { cn } from "../lib/cn";
import { focusRingInset } from "../lib/focus-ring";

/**
 * Menubar — a horizontal bar of menus (File · Edit · View).
 *
 * - `Menubar` owns the open menu and the trigger order.
 * - `MenubarMenu` wraps a trigger + content pair and names it.
 * - `MenubarTrigger` is each `role="menuitem"` headline.
 * - `MenubarContent` is the floating menu under a trigger.
 *
 * Keyboard: Left/Right move between menus (opening the neighbour), Down
 * opens and focuses the first item, Escape returns to the trigger.
 */

type OpenSource = "pointer" | "keyboard";

interface MenubarContextValue {
  value: string | null;
  setValue: (value: string | null) => void;
  openSource: OpenSource;
  setOpenSource: (source: OpenSource) => void;
  triggerNodes: Map<string, HTMLButtonElement>;
  contentNodes: Map<string, HTMLDivElement>;
  moveAdjacent: (direction: 1 | -1, from?: string) => void;
}

const MenubarCtx = React.createContext<MenubarContextValue | null>(null);

function useMenubar(name: string): MenubarContextValue {
  const ctx = React.useContext(MenubarCtx);
  if (!ctx) throw new Error(`<${name}> must be used inside <Menubar>.`);
  return ctx;
}

const MenubarMenuCtx = React.createContext<string>("");

export interface MenubarProps
  extends Omit<React.HTMLAttributes<HTMLDivElement>, "defaultValue"> {
  value?: string | null;
  defaultValue?: string | null;
  onValueChange?: (value: string | null) => void;
}

export function Menubar({
  className,
  value,
  defaultValue = null,
  onValueChange,
  children,
  ...props
}: MenubarProps) {
  const [active, setActive] = useControllableState<string | null>({
    value,
    defaultValue,
    onChange: onValueChange,
    name: "Menubar",
  });

  const [openSource, setOpenSource] = React.useState<OpenSource>("pointer");

  const triggerNodes = React.useRef(new Map<string, HTMLButtonElement>());
  const contentNodes = React.useRef(new Map<string, HTMLDivElement>());

  const moveAdjacent = React.useCallback(
    (direction: 1 | -1, from?: string) => {
      const values = Array.from(triggerNodes.current.keys());
      if (values.length === 0) return;

      const index = values.indexOf(from ?? active ?? values[0]);
      const next = values[(index + direction + values.length) % values.length];
      setActive(next);
      setOpenSource("keyboard");
      triggerNodes.current.get(next)?.focus();
    },
    [active, setActive]
  );

  const ctx = React.useMemo<MenubarContextValue>(
    () => ({
      value: active,
      setValue: setActive,
      openSource,
      setOpenSource,
      triggerNodes: triggerNodes.current,
      contentNodes: contentNodes.current,
      moveAdjacent,
    }),
    [active, setActive, openSource, moveAdjacent]
  );

  return (
    <MenubarCtx.Provider value={ctx}>
      <div
        role="menubar"
        className={cn(
          "flex items-center gap-1 rounded-lg border border-line bg-surface p-1",
          className
        )}
        {...props}
      >
        {children}
      </div>
    </MenubarCtx.Provider>
  );
}

export interface MenubarMenuProps {
  value: string;
  children: React.ReactNode;
}

export function MenubarMenu({ value, children }: MenubarMenuProps) {
  return (
    <MenubarMenuCtx.Provider value={value}>{children}</MenubarMenuCtx.Provider>
  );
}

export type MenubarTriggerProps =
  React.ButtonHTMLAttributes<HTMLButtonElement>;

export function MenubarTrigger({
  className,
  children,
  ...props
}: MenubarTriggerProps) {
  const menuValue = React.useContext(MenubarMenuCtx);
  const { value, setValue, setOpenSource, triggerNodes, moveAdjacent } =
    useMenubar("MenubarTrigger");
  const isOpen = value === menuValue;

  return (
    <button
      ref={(el) => {
        if (el) triggerNodes.set(menuValue, el);
        else triggerNodes.delete(menuValue);
      }}
      type="button"
      role="menuitem"
      aria-haspopup="menu"
      aria-expanded={isOpen}
      onClick={() => {
        setOpenSource("pointer");
        setValue(isOpen ? null : menuValue);
      }}
      onKeyDown={(event) => {
        switch (event.key) {
          case "ArrowDown":
            event.preventDefault();
            setOpenSource("keyboard");
            if (!isOpen) setValue(menuValue);
            break;
          case "ArrowRight":
            event.preventDefault();
            moveAdjacent(1, menuValue);
            break;
          case "ArrowLeft":
            event.preventDefault();
            moveAdjacent(-1, menuValue);
            break;
          case "Enter":
          case " ":
            event.preventDefault();
            setOpenSource("keyboard");
            setValue(isOpen ? null : menuValue);
            break;
        }
      }}
      className={cn(
        "inline-flex select-none items-center gap-1.5 rounded-md px-3 py-1.5 text-sm font-medium",
        "transition-colors duration-fast",
        focusRingInset,
        isOpen
          ? "bg-soft text-foreground"
          : "text-muted hover:bg-soft hover:text-foreground",
        className
      )}
      {...props}
    >
      {children}
    </button>
  );
}

export interface MenubarContentProps
  extends React.HTMLAttributes<HTMLDivElement> {
  placement?: FloatingPlacement;
  offset?: number;
}

export function MenubarContent({
  className,
  placement = "bottom-start",
  offset = 4,
  children,
  ...props
}: MenubarContentProps) {
  const menuValue = React.useContext(MenubarMenuCtx);
  const { value, setValue, openSource, triggerNodes, contentNodes, moveAdjacent } =
    useMenubar("MenubarContent");
  const isOpen = value === menuValue;

  const contentRef = React.useRef<HTMLDivElement | null>(null);
  const setContentRef = (el: HTMLDivElement | null) => {
    contentRef.current = el;
    if (el) contentNodes.set(menuValue, el);
    else contentNodes.delete(menuValue);
  };

  const anchorRef = React.useRef<HTMLElement | null>(null);

  // Keep the anchor in sync with the trigger node (it may mount after us).
  React.useLayoutEffect(() => {
    anchorRef.current = triggerNodes.get(menuValue) ?? null;
  }, [isOpen, menuValue, triggerNodes]);

  const result = useFloating({
    open: isOpen,
    anchorRef,
    contentRef,
    placement,
    offset,
    viewportPadding: 8,
    flip: true,
  });

  const { focusItem } = useRovingFocus({
    containerRef: contentRef,
    enabled: isOpen,
    itemSelector: '[role="menuitem"]:not([disabled])',
    orientation: "vertical",
    onSelect: () => setValue(null),
  });

  useEscapeKey(isOpen, (open) => {
    setValue(open ? menuValue : null);
    triggerNodes.get(menuValue)?.focus();
  });

  React.useEffect(() => {
    if (isOpen && openSource === "keyboard") {
      focusItem(0);
    }
  }, [isOpen, openSource, focusItem]);

  React.useEffect(() => {
    if (!isOpen) return;

    const onPointerDown = (event: PointerEvent) => {
      const target = event.target as Node;
      if (!contentRef.current?.contains(target)) {
        setValue(null);
      }
    };

    document.addEventListener("pointerdown", onPointerDown, true);
    return () => document.removeEventListener("pointerdown", onPointerDown, true);
  }, [isOpen, setValue]);

  if (!isOpen) return null;

  return (
    <Portal>
      <OverlaySurface
        ref={setContentRef}
        role="menu"
        aria-orientation="vertical"
        data-menubar-content={menuValue}
        style={{
          left: result?.left ?? 0,
          top: result?.top ?? 0,
          visibility: result ? "visible" : "hidden",
          pointerEvents: result ? "auto" : "none",
        }}
        onKeyDown={(event) => {
          if (event.key === "ArrowRight") {
            event.preventDefault();
            setValue(null);
            moveAdjacent(1, menuValue);
          } else if (event.key === "ArrowLeft") {
            event.preventDefault();
            setValue(null);
            moveAdjacent(-1, menuValue);
          }
        }}
        className={cn("min-w-48 p-1.5", className)}
        {...props}
      >
        {children}
      </OverlaySurface>
    </Portal>
  );
}

export interface MenubarItemProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  /** Action invoked when the item is chosen. */
  onSelect?: () => void;
  variant?: "default" | "danger";
}

export function MenubarItem({
  className,
  variant = "default",
  onSelect,
  children,
  ...props
}: MenubarItemProps) {
  const { setValue } = useMenubar("MenubarItem");

  return (
    <button
      type="button"
      role="menuitem"
      tabIndex={-1}
      onClick={() => {
        onSelect?.();
        setValue(null);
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

export function MenubarSeparator({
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

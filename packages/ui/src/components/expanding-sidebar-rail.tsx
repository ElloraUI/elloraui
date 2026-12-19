"use client";

import * as React from "react";
import { ChevronDown, PanelLeft } from "lucide-react";
import type { LucideIcon } from "lucide-react";

import { useControllableState, useLabelId } from "../lib/a11y";
import { cn } from "../lib/cn";
import { focusRing } from "../lib/focus-ring";
import { usePrefersReducedMotion } from "../lib/motion";

/** A top-level or nested destination in the sidebar rail. */
export interface SidebarRailItem {
  /** Stable unique id. */
  id: string;
  /** Visible label (shown when expanded and in the collapsed tooltip). */
  label: string;
  /** Optional leading icon. */
  icon?: LucideIcon;
  /** Optional destination URL. */
  href?: string;
  /** Optional click handler for non-link items. */
  onClick?: () => void;
  /** Nested links revealed when the rail is expanded. */
  children?: SidebarRailItem[];
}

export interface ExpandingSidebarRailProps
  extends Omit<React.HTMLAttributes<HTMLElement>, "children"> {
  /** Navigation items, optionally with nested children. */
  items: SidebarRailItem[];
  /** Active item id. */
  activeId?: string;
  /** Active URL, matched against item hrefs. */
  activeHref?: string;
  /** Controlled pinned expansion state. */
  expanded?: boolean;
  /** Initial pinned state when uncontrolled. */
  defaultExpanded?: boolean;
  /** Called when the pinned expansion state changes. */
  onExpandedChange?: (expanded: boolean) => void;
  /** localStorage key used to persist the pinned state. */
  persistKey?: string;
  /** Small heading shown at the top when expanded. */
  heading?: string;
  /** Accessible label for the sidebar landmark. */
  label?: string;
}

/**
 * ExpandingSidebarRail — an icon rail that expands on hover, focus or toggle
 * to reveal labels and nested groups. A short hover-intent pause lets a
 * collapsed tooltip appear before the rail opens; labels fade and slide in
 * with a short stagger.
 */
export const ExpandingSidebarRail = React.forwardRef<
  HTMLElement,
  ExpandingSidebarRailProps
>(function ExpandingSidebarRail(
  {
    className,
    items,
    activeId,
    activeHref,
    expanded,
    defaultExpanded = false,
    onExpandedChange,
    persistKey,
    heading = "Workspace",
    label = "Sidebar",
    onMouseEnter,
    onMouseLeave,
    onFocus,
    onBlur,
    ...props
  },
  ref
) {
  const reduced = usePrefersReducedMotion();
  const contentId = `${useLabelId()}-rail`;
  const [pinned, setPinned] = useControllableState<boolean>({
    value: expanded,
    defaultValue: defaultExpanded,
    onChange: onExpandedChange,
    name: "ExpandingSidebarRail",
  });
  const [hovered, setHovered] = React.useState(false);
  const [focused, setFocused] = React.useState(false);
  const [openGroups, setOpenGroups] = React.useState<Record<string, boolean>>({});
  const railRef = React.useRef<HTMLElement | null>(null);
  const restoredKeyRef = React.useRef<string | null>(null);
  const dismissedRef = React.useRef(false);
  const hoverTimerRef = React.useRef<number | null>(null);
  const groupClickExpandedRef = React.useRef<string | null>(null);
  const temporary = hovered || focused;
  const isExpanded = pinned || temporary;

  const clearHoverTimer = React.useCallback(() => {
    if (hoverTimerRef.current !== null) {
      window.clearTimeout(hoverTimerRef.current);
      hoverTimerRef.current = null;
    }
  }, []);

  React.useEffect(() => clearHoverTimer, [clearHoverTimer]);

  const setRailRef = React.useCallback(
    (node: HTMLElement | null) => {
      railRef.current = node;
      if (typeof ref === "function") ref(node);
      else if (ref) (ref as React.MutableRefObject<HTMLElement | null>).current = node;
    },
    [ref]
  );

  // Restore and persist the pinned state only on the client.
  React.useEffect(() => {
    if (!persistKey || restoredKeyRef.current === persistKey) return;
    restoredKeyRef.current = persistKey;
    try {
      const stored = window.localStorage.getItem(persistKey);
      if (stored === "1") setPinned(true);
      else if (stored === "0") setPinned(false);
    } catch {
      // Storage can be blocked; default state remains usable.
    }
  }, [persistKey, setPinned]);

  React.useEffect(() => {
    const rail = railRef.current;
    if (!rail) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape" && !pinned && temporary) {
        event.stopPropagation();
        dismissedRef.current = true;
        clearHoverTimer();
        setHovered(false);
        setFocused(false);
        rail.focus({ preventScroll: true });
      }
    };
    rail.addEventListener("keydown", onKeyDown);
    return () => rail.removeEventListener("keydown", onKeyDown);
  }, [temporary, pinned, clearHoverTimer]);

  const handleMouseEnter = (event: React.MouseEvent<HTMLElement>) => {
    onMouseEnter?.(event);
    if (!pinned) dismissedRef.current = false;
    clearHoverTimer();
    hoverTimerRef.current = window.setTimeout(() => {
      hoverTimerRef.current = null;
      setHovered(true);
    }, 180);
  };

  const handleMouseLeave = (event: React.MouseEvent<HTMLElement>) => {
    onMouseLeave?.(event);
    clearHoverTimer();
    dismissedRef.current = false;
    setHovered(false);
  };

  const handleFocus = (event: React.FocusEvent<HTMLElement>) => {
    onFocus?.(event);
    clearHoverTimer();
    if (dismissedRef.current) {
      if (event.target === event.currentTarget) return;
      dismissedRef.current = false;
    }
    setFocused(true);
  };

  const handleBlur = (event: React.FocusEvent<HTMLElement>) => {
    onBlur?.(event);
    if (event.currentTarget.contains(event.relatedTarget as Node | null)) return;
    dismissedRef.current = false;
    setFocused(false);
  };

  const handlePinToggle = () => {
    const next = !pinned;
    if (!next) {
      clearHoverTimer();
      dismissedRef.current = true;
      setHovered(false);
      setFocused(false);
    } else {
      dismissedRef.current = false;
    }
    setPinned(next);
    if (persistKey) {
      try {
        window.localStorage.setItem(persistKey, next ? "1" : "0");
      } catch {
        // Ignore blocked storage.
      }
    }
  };

  const isActive = (item: SidebarRailItem) =>
    item.id === activeId || (item.href !== undefined && item.href === activeHref);

  const renderLabel = (text: string, index: number, extra?: React.ReactNode) => (
    <span
      aria-hidden="true"
      className={cn(
        "pointer-events-none absolute left-12 top-1/2 z-[2] flex max-w-[calc(100%-3rem)] -translate-y-1/2 items-center gap-1.5 overflow-hidden whitespace-nowrap text-sm font-medium transition-[opacity,transform] duration-slow ease-spring-soft motion-reduce:transition-none",
        isExpanded
          ? "translate-x-0 opacity-100"
          : "-translate-x-1.5 opacity-0"
      )}
      style={{
        transitionDelay: isExpanded && !reduced ? `${Math.min(index, 6) * 26}ms` : "0ms",
      }}
    >
      {text}
      {extra}
    </span>
  );

  const renderItem = (
    item: SidebarRailItem,
    index: number,
    nested = false
  ) => {
    const Icon = item.icon;
    const active = isActive(item);
    const hasChildren = Boolean(item.children?.length);
    const groupOpen = openGroups[item.id] ?? true;

    const rowClasses = cn(
      "group/rail-item relative flex h-10 items-center rounded-lg transition-colors duration-fast",
      nested
        ? "pl-11 pr-3"
        : isExpanded
          ? "pl-2.5 pr-3"
          : "justify-center",
      active
        ? "bg-soft text-foreground"
        : "text-muted hover:bg-soft/70 hover:text-foreground"
    );

    const iconClasses = cn(
      "inline-flex size-9 shrink-0 items-center justify-center rounded-lg",
      focusRing
    );

    const tooltip = !isExpanded ? (
      <span
        aria-hidden="true"
        className="pointer-events-none absolute left-[calc(100%+8px)] top-1/2 z-popover hidden -translate-y-1/2 whitespace-nowrap rounded-md border border-line bg-surface px-2 py-1 text-xs font-medium text-foreground shadow-sm group-hover/rail-item:block"
      >
        {item.label}
      </span>
    ) : null;

    if (hasChildren) {
      return (
        <li key={item.id}>
          <div className={rowClasses}>
            <button
              type="button"
              aria-expanded={isExpanded ? groupOpen : false}
              aria-controls={
                isExpanded ? `${contentId}-group-${item.id}` : undefined
              }
              onPointerDown={() => {
                if (!isExpanded) groupClickExpandedRef.current = item.id;
              }}
              onClick={() => {
                if (groupClickExpandedRef.current === item.id) {
                  groupClickExpandedRef.current = null;
                  return;
                }
                if (!isExpanded) {
                  clearHoverTimer();
                  setHovered(true);
                  return;
                }
                setOpenGroups((prev) => ({
                  ...prev,
                  [item.id]: !(prev[item.id] ?? true),
                }));
              }}
              className={iconClasses}
              aria-label={item.label}
            >
              {Icon ? <Icon className="size-4" aria-hidden="true" /> : null}
            </button>
            {tooltip}
            {renderLabel(
              item.label,
              index,
              <ChevronDown
                aria-hidden="true"
                className={cn(
                  "size-3.5 text-faint transition-transform duration-base ease-out motion-reduce:transition-none",
                  groupOpen && "rotate-180"
                )}
              />
            )}
          </div>
          {isExpanded ? (
            <ul
              id={`${contentId}-group-${item.id}`}
              className={cn(
                "mt-0.5 space-y-0.5 border-l border-line pl-0 transition-[opacity,transform] duration-base ease-out motion-reduce:transition-none",
                groupOpen
                  ? "translate-y-0 opacity-100"
                  : "pointer-events-none -translate-y-1 opacity-0 h-0"
              )}
            >
              {groupOpen
                ? item.children?.map((child, childIndex) =>
                    renderItem(child, childIndex, true)
                  )
                : null}
            </ul>
          ) : null}
        </li>
      );
    }

    const shared = cn(iconClasses, "relative");

    return (
      <li key={item.id} className="relative">
        <div className={rowClasses}>
          {item.href ? (
            <a
              href={item.href}
              aria-current={active ? "page" : undefined}
              className={shared}
              aria-label={item.label}
            >
              {Icon ? <Icon className="size-4" aria-hidden="true" /> : null}
            </a>
          ) : (
            <button
              type="button"
              aria-current={active ? "page" : undefined}
              onClick={() => item.onClick?.()}
              className={shared}
              aria-label={item.label}
            >
              {Icon ? <Icon className="size-4" aria-hidden="true" /> : null}
            </button>
          )}
          {!isExpanded ? tooltip : null}
          {renderLabel(item.label, index)}
        </div>
      </li>
    );
  };

  return (
    <aside
      ref={setRailRef}
      tabIndex={-1}
      aria-label={label}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      onFocus={handleFocus}
      onBlur={handleBlur}
      className={cn(
        "relative h-full min-h-[320px] shrink-0 rounded-xl outline-none transition-[width] duration-slow ease-spring-soft motion-reduce:transition-none",
        isExpanded ? "w-56" : "w-16",
        className
      )}
      {...props}
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 rounded-xl border border-line bg-surface shadow-xs"
      />
      <div id={contentId} className="relative flex h-full flex-col py-2">
        <div
          className={cn(
            "mb-2 flex h-10 items-center",
            isExpanded ? "gap-2 px-3" : "justify-center"
          )}
        >
          <button
            type="button"
            aria-expanded={isExpanded}
            aria-controls={`${contentId}-nav`}
            aria-label={pinned ? "Collapse sidebar" : "Pin sidebar open"}
            onClick={handlePinToggle}
            className={cn(
              "inline-flex h-8 shrink-0 items-center justify-center gap-1 rounded-lg bg-soft text-foreground transition-colors duration-fast hover:bg-soft/80",
              isExpanded ? "px-2" : "w-8",
              focusRing
            )}
          >
            <PanelLeft className="size-4" aria-hidden="true" />
            {isExpanded ? (
              <ChevronDown
                className={cn(
                  "size-3.5 text-faint transition-transform duration-base ease-out motion-reduce:transition-none",
                  pinned ? "rotate-180" : "-rotate-90"
                )}
                aria-hidden="true"
              />
            ) : null}
          </button>
          {isExpanded ? (
            <span className="min-w-0 flex-1 truncate text-xs font-medium uppercase tracking-[0.14em] text-faint opacity-100 transition-opacity duration-base ease-out motion-reduce:transition-none">
              {heading}
            </span>
          ) : null}
        </div>
        <nav id={`${contentId}-nav`} aria-label={`${label} navigation`} className="flex-1">
          <ul className="space-y-0.5">
            {items.map((item, index) => renderItem(item, index))}
          </ul>
        </nav>
      </div>
    </aside>
  );
});

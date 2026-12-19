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
  /** Visible label (shown when expanded and in tooltips). */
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
 * to reveal labels and nested groups. Labels fade and slide in with a short
 * stagger; tooltips only appear while collapsed.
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
  const [temporary, setTemporary] = React.useState(false);
  const [openGroups, setOpenGroups] = React.useState<Record<string, boolean>>({});
  const railRef = React.useRef<HTMLElement | null>(null);
  const isExpanded = pinned || temporary;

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
    if (!persistKey) return;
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
      if (event.key === "Escape" && temporary) {
        setTemporary(false);
        rail.focus();
      }
    };
    rail.addEventListener("keydown", onKeyDown);
    return () => rail.removeEventListener("keydown", onKeyDown);
  }, [temporary]);

  const isActive = (item: SidebarRailItem) =>
    item.id === activeId || (item.href !== undefined && item.href === activeHref);

  const renderLabel = (text: string, index: number, extra?: React.ReactNode) => (
    <span
      className={cn(
        "pointer-events-none absolute left-12 top-1/2 z-[2] flex -translate-y-1/2 items-center gap-1.5 whitespace-nowrap text-sm font-medium transition-[opacity,transform] duration-slow ease-spring-soft motion-reduce:transition-none",
        isExpanded
          ? "translate-x-0 opacity-100"
          : "-translate-x-1.5 opacity-0",
        !isExpanded && "pointer-events-none"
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
      nested ? "pl-11 pr-3" : "pl-2.5 pr-3",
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
        role="tooltip"
        className="pointer-events-none absolute left-[calc(100%+8px)] top-1/2 z-popover -translate-y-1/2 whitespace-nowrap rounded-md border border-line bg-surface px-2 py-1 text-xs font-medium text-foreground opacity-0 shadow-sm transition-opacity duration-fast group-hover/rail-item:opacity-100 group-focus-within/rail-item:opacity-100"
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
              aria-expanded={isExpanded ? groupOpen : undefined}
              aria-controls={`${contentId}-group-${item.id}`}
              onClick={() => {
                if (!isExpanded) {
                  setTemporary(true);
                } else {
                  setOpenGroups((prev) => ({
                    ...prev,
                    [item.id]: !(prev[item.id] ?? true),
                  }));
                }
              }}
              onFocus={() => setTemporary(true)}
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
              onClick={() => setTemporary(false)}
              onFocus={() => setTemporary(true)}
              className={shared}
              aria-label={item.label}
            >
              {Icon ? <Icon className="size-4" aria-hidden="true" /> : null}
            </a>
          ) : (
            <button
              type="button"
              aria-current={active ? "page" : undefined}
              onClick={() => {
                item.onClick?.();
                setTemporary(false);
              }}
              onFocus={() => setTemporary(true)}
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
      onMouseEnter={() => setTemporary(true)}
      onMouseLeave={() => setTemporary(false)}
      onFocus={() => setTemporary(true)}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget as Node | null)) {
          setTemporary(false);
        }
      }}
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
        <div className="mb-2 flex h-10 items-center gap-2 px-3">
          <span className="inline-flex size-8 shrink-0 items-center justify-center rounded-lg bg-soft text-foreground">
            <PanelLeft className="size-4" aria-hidden="true" />
          </span>
          <span
            className={cn(
              "truncate text-xs font-medium uppercase tracking-[0.14em] text-faint transition-[opacity,transform] duration-base ease-out motion-reduce:transition-none",
              isExpanded ? "translate-x-0 opacity-100" : "-translate-x-1 opacity-0"
            )}
          >
            {heading}
          </span>
          <button
            type="button"
            aria-expanded={isExpanded}
            aria-controls={`${contentId}-nav`}
            aria-label={pinned ? "Collapse sidebar" : "Pin sidebar open"}
            onClick={() => {
              const next = !pinned;
              setPinned(next);
              if (pinned) setTemporary(false);
              if (persistKey) {
                try {
                  window.localStorage.setItem(persistKey, next ? "1" : "0");
                } catch {
                  // Ignore blocked storage.
                }
              }
            }}
            className={cn(
              "ml-auto inline-flex size-7 shrink-0 items-center justify-center rounded-md text-faint transition-colors hover:bg-soft hover:text-foreground",
              focusRing
            )}
          >
            <ChevronDown
              className={cn(
                "size-3.5 -rotate-90 transition-transform duration-base ease-out motion-reduce:transition-none",
                isExpanded && "rotate-90"
              )}
              aria-hidden="true"
            />
          </button>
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

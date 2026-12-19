"use client";

import * as React from "react";

import { useLabelId } from "../lib/a11y";
import { cn } from "../lib/cn";
import { focusRing } from "../lib/focus-ring";
import type { NavItem } from "./floating-navbar";

export interface NotchNavbarProps
  extends Omit<React.HTMLAttributes<HTMLDivElement>, "children"> {
  /** Current page title shown inside the notch. */
  title: string;
  /** Quick links revealed when the bar opens. */
  links: NavItem[];
  /** Optional brand mark shown before the title. */
  logo?: React.ReactNode;
  /** Small status line revealed with the links. */
  status?: string;
  /** Controlled expanded state. */
  open?: boolean;
  /** Initial expanded state when uncontrolled. */
  defaultOpen?: boolean;
  /** Called when the expanded state changes. */
  onOpenChange?: (open: boolean) => void;
}

/**
 * NotchNavbar — an edge-attached bar with a curved central notch. The notch
 * holds the active page; hover, focus or click opens a quick-links tray.
 */
export const NotchNavbar = React.forwardRef<HTMLDivElement, NotchNavbarProps>(
  function NotchNavbar(
    {
      className,
      title,
      links,
      logo,
      status = "All systems operational",
      open,
      defaultOpen = false,
      onOpenChange,
      onMouseEnter,
      onMouseLeave,
      onFocus,
      onBlur,
      ...props
    },
    ref
  ) {
    const trayId = `${useLabelId()}-tray`;
    const rootRef = React.useRef<HTMLDivElement | null>(null);
    const dismissedRef = React.useRef(false);
    const [uncontrolledOpen, setUncontrolledOpen] = React.useState(defaultOpen);
    const [hovered, setHovered] = React.useState(false);
    const [focused, setFocused] = React.useState(false);
    const isControlled = open !== undefined;
    const pinned = isControlled ? open : uncontrolledOpen;
    const expanded = pinned || hovered || focused;

    const setPinned = React.useCallback(
      (next: boolean) => {
        if (!isControlled) setUncontrolledOpen(next);
        onOpenChange?.(next);
      },
      [isControlled, onOpenChange]
    );

    const collapse = React.useCallback(
      (focusTrigger = false) => {
        dismissedRef.current = true;
        setPinned(false);
        setHovered(false);
        setFocused(false);
        if (focusTrigger) {
          rootRef.current
            ?.querySelector<HTMLElement>("[data-notch-trigger]")
            ?.focus();
        }
      },
      [setPinned]
    );

    const setRootRef = React.useCallback(
      (node: HTMLDivElement | null) => {
        rootRef.current = node;
        if (typeof ref === "function") ref(node);
        else if (ref) (ref as React.MutableRefObject<HTMLDivElement | null>).current = node;
      },
      [ref]
    );

    React.useEffect(() => {
      if (!expanded) return;
      const onKeyDown = (event: KeyboardEvent) => {
        if (event.key === "Escape") {
          collapse(true);
        }
      };
      const onPointerDown = (event: PointerEvent) => {
        if (!rootRef.current?.contains(event.target as Node)) {
          collapse();
        }
      };
      document.addEventListener("keydown", onKeyDown);
      document.addEventListener("pointerdown", onPointerDown, true);
      return () => {
        document.removeEventListener("keydown", onKeyDown);
        document.removeEventListener("pointerdown", onPointerDown, true);
      };
    }, [expanded, collapse]);

    const handleTriggerClick = () => {
      if (pinned) {
        collapse();
      } else {
        dismissedRef.current = false;
        setPinned(true);
      }
    };

    const handleMouseEnter = (event: React.MouseEvent<HTMLDivElement>) => {
      onMouseEnter?.(event);
      dismissedRef.current = false;
      setHovered(true);
    };

    const handleMouseLeave = (event: React.MouseEvent<HTMLDivElement>) => {
      onMouseLeave?.(event);
      dismissedRef.current = false;
      setHovered(false);
    };

    const handleFocus = (event: React.FocusEvent<HTMLDivElement>) => {
      onFocus?.(event);
      if (dismissedRef.current) return;
      setFocused(true);
    };

    const handleBlur = (event: React.FocusEvent<HTMLDivElement>) => {
      onBlur?.(event);
      if (event.currentTarget.contains(event.relatedTarget as Node | null)) return;
      dismissedRef.current = false;
      setFocused(false);
      if (!isControlled) setUncontrolledOpen(false);
    };

    return (
      <div className="pointer-events-none fixed inset-x-0 top-0 z-sticky flex justify-center px-4 pt-0">
        <div
          ref={setRootRef}
          onMouseEnter={handleMouseEnter}
          onMouseLeave={handleMouseLeave}
          onFocus={handleFocus}
          onBlur={handleBlur}
          className={cn(
            "pointer-events-auto group relative w-full max-w-[440px]",
            className
          )}
          {...props}
        >
          <div
            className={cn(
              "relative pt-0 transition-[height] duration-slow ease-spring-soft motion-reduce:transition-none",
              expanded ? "h-[66px]" : "h-[62px]"
            )}
          >
            <svg
              aria-hidden="true"
              viewBox="0 0 440 66"
              preserveAspectRatio="none"
              className="absolute inset-0 h-full w-full overflow-visible"
            >
              <path
                d="M14 0 H426 Q440 0 440 14 V34 Q440 46 428 46 H274 C262 46 258 66 244 66 H196 C182 66 178 46 166 46 H12 Q0 46 0 34 V14 Q0 0 14 0 Z"
                className="fill-surface stroke-line [stroke-width:1]"
              />
            </svg>

            <div className="relative z-[1] flex h-[46px] items-center justify-between px-5 text-sm">
              <div className="flex min-w-0 items-center gap-2 text-muted">
                {logo}
                <span className="hidden truncate text-xs text-faint sm:inline">
                  Workspace
                </span>
              </div>
              <button
                type="button"
                data-notch-trigger
                aria-expanded={expanded}
                aria-controls={trayId}
                onClick={handleTriggerClick}
                className={cn(
                  "inline-flex max-w-[220px] items-center gap-1.5 truncate rounded-full px-3 py-1.5 text-sm font-medium text-foreground transition-colors hover:bg-soft",
                  focusRing
                )}
              >
                <span className="truncate">{title}</span>
                <svg
                  aria-hidden="true"
                  viewBox="0 0 12 12"
                  className={cn(
                    "size-3 shrink-0 text-faint transition-transform duration-base ease-out motion-reduce:transition-none",
                    expanded && "rotate-180"
                  )}
                >
                  <path
                    d="M2.5 4.5 6 8l3.5-3.5"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.4"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </button>
              <span className="size-7" aria-hidden="true" />
            </div>

            <div className="pointer-events-none absolute inset-x-0 top-[42px] z-[2] flex justify-center">
              <div
                className={cn(
                  "flex h-[24px] items-center gap-1.5 rounded-b-xl px-3 text-[11px] font-medium tracking-tight text-faint"
                )}
              >
                <span className="size-1.5 rounded-full bg-success" aria-hidden="true" />
                {status}
              </div>
            </div>
          </div>

          <div
            id={trayId}
            aria-hidden={!expanded}
            className={cn(
              "absolute inset-x-3 top-[64px] origin-top rounded-b-2xl border-x border-b border-line bg-surface px-3 pb-3 pt-2 shadow-lg",
              "transition-[opacity,transform,clip-path] duration-slow ease-spring-soft motion-reduce:transition-none",
              expanded
                ? "pointer-events-auto translate-y-0 scale-100 opacity-100 [clip-path:inset(0_0_0_0_round_0_0_16px_16px)]"
                : "pointer-events-none -translate-y-2 scale-[0.97] opacity-0 [clip-path:inset(0_0_100%_0_round_0_0_16px_16px)]"
            )}
          >
            <nav aria-label="Quick links">
              <ul className="grid grid-cols-2 gap-1 sm:grid-cols-4">
                {links.map((link) => {
                  const Icon = link.icon;
                  return (
                    <li key={link.href}>
                      <a
                        href={link.href}
                        tabIndex={expanded ? 0 : -1}
                        className={cn(
                          "flex items-center justify-center gap-1.5 rounded-lg px-2 py-2 text-xs font-medium text-muted transition-colors duration-fast hover:bg-soft hover:text-foreground",
                          focusRing
                        )}
                      >
                        {Icon ? <Icon className="size-3.5" aria-hidden="true" /> : null}
                        {link.label}
                      </a>
                    </li>
                  );
                })}
              </ul>
            </nav>
          </div>
        </div>
      </div>
    );
  }
);

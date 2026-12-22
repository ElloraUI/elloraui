"use client";

import * as React from "react";
import { ChevronDown } from "lucide-react";

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "./dropdown-menu";
import { useControllableState } from "../lib/a11y";
import { cn } from "../lib/cn";
import { focusRing } from "../lib/focus-ring";
import type { FloatingPlacement } from "../lib/position";

/** A single action inside an OriginAwareMenu. */
export interface OriginAwareMenuItem {
  /** Stable identifier used as the React key. */
  id: string;
  /** Visible action label. */
  label: string;
  /** Optional decorative icon shown before the label. */
  icon?: React.ReactNode;
  /** Optional keyboard shortcut hint shown on the trailing edge. */
  shortcut?: string;
  /** Render as a destructive action. */
  danger?: boolean;
  /** Prevent selection and remove the item from keyboard navigation. */
  disabled?: boolean;
  /** Draw a separator above this item. */
  separatorBefore?: boolean;
  /** Invoked when the item is chosen by pointer or keyboard. */
  onSelect?: () => void;
}

export interface OriginAwareMenuProps {
  /** Trigger content (plain text or an inline icon + label). */
  trigger: React.ReactNode;
  /** Actions to render in the menu, in order. */
  items: OriginAwareMenuItem[];
  /** Accessible name for the menu surface. */
  menuLabel?: string;
  /** Horizontal alignment against the trigger. */
  align?: "start" | "center" | "end";
  /** Explicit placement; overrides `align` when provided. */
  placement?: FloatingPlacement;
  /** Gap between trigger and menu, in px. */
  offset?: number;
  /** Controlled open state. */
  open?: boolean;
  /** Initial open state when uncontrolled. */
  defaultOpen?: boolean;
  /** Called when the menu opens or closes. */
  onOpenChange?: (open: boolean) => void;
  /** Classes merged onto the trigger button. */
  className?: string;
  /** Classes merged onto the floating menu surface. */
  contentClassName?: string;
}

/**
 * OriginAwareMenu — a menu that scales out of the exact point on its trigger
 * it was launched from, stays inside the viewport (flipping sides when
 * needed), and returns focus to the trigger when dismissed.
 *
 * Built on the shared DropdownMenu primitives: roving focus, Arrow keys,
 * Home/End, Enter/Space selection, Escape and click-outside all come from
 * the same base. Motion uses only opacity + scale with the resolved
 * `transform-origin`, and collapses under `prefers-reduced-motion`.
 */
export const OriginAwareMenu = React.forwardRef<
  HTMLButtonElement,
  OriginAwareMenuProps
>(function OriginAwareMenu(
  {
    trigger,
    items,
    menuLabel = "Actions",
    align = "start",
    placement,
    offset = 8,
    open,
    defaultOpen = false,
    onOpenChange,
    className,
    contentClassName,
  },
  ref
) {
  const [isOpen, setIsOpen] = useControllableState<boolean>({
    value: open,
    defaultValue: defaultOpen,
    onChange: onOpenChange,
    name: "OriginAwareMenu",
  });

  return (
    <DropdownMenu open={isOpen} onOpenChange={setIsOpen}>
      <DropdownMenuTrigger
        ref={ref}
        className={cn(
          "inline-flex h-11 min-w-11 select-none items-center justify-center gap-2 rounded-lg border border-line-strong bg-surface px-4 text-sm font-medium text-foreground",
          "transition-[border-color,background-color] duration-fast ease-out motion-reduce:transition-none",
          "hover:border-foreground/40 hover:bg-soft/60",
          focusRing,
          className
        )}
      >
        <span>{trigger}</span>
        <ChevronDown
          aria-hidden="true"
          className={cn(
            "size-4 text-muted transition-transform duration-fast ease-out motion-reduce:transition-none",
            isOpen && "rotate-180"
          )}
        />
      </DropdownMenuTrigger>
      <DropdownMenuContent
        align={align}
        placement={placement}
        offset={offset}
        originAware
        aria-label={menuLabel}
        className={cn("min-w-56 p-1.5", contentClassName)}
      >
        {items.map((item) => (
          <React.Fragment key={item.id}>
            {item.separatorBefore ? <DropdownMenuSeparator /> : null}
            <DropdownMenuItem
              variant={item.danger ? "danger" : "default"}
              disabled={item.disabled}
              onSelect={item.onSelect}
            >
              {item.icon ? (
                <span
                  aria-hidden="true"
                  className="inline-flex size-4 shrink-0 items-center justify-center text-muted [&>svg]:size-4"
                >
                  {item.icon}
                </span>
              ) : null}
              <span className="min-w-0 flex-1 truncate">{item.label}</span>
              {item.shortcut ? (
                <kbd className="ml-4 shrink-0 font-mono text-[11px] font-normal tracking-wide text-faint">
                  {item.shortcut}
                </kbd>
              ) : null}
            </DropdownMenuItem>
          </React.Fragment>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
});

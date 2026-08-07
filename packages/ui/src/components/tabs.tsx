"use client";
import * as React from "react";

import { useControllableState, useLabelId } from "../lib/a11y";
import { cn } from "../lib/cn";
import { focusRingInset } from "../lib/focus-ring";

/**
 * Tabs — accessible tab switching with full keyboard landmarks.
 *
 * - `tabs` owns the selected value (controlled or uncontrolled).
 * - `tabs` list exposes a `role="tablist"` with roving-tabindex arrows.
 * - `TabsTrigger` is each selectable tab.
 * - `TabsContent` is the labelled panel.
 */

export interface TabsProps
  extends Omit<React.HTMLAttributes<HTMLDivElement>, "onChange"> {
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
}

interface TabsContextValue {
  value: string;
  setValue: (value: string) => void;
  baseId: string;
}

const TabsCtx = React.createContext<TabsContextValue | null>(null);

function useTabsContext(component: string): TabsContextValue {
  const ctx = React.useContext(TabsCtx);
  if (!ctx) {
    throw new Error(`<${component}> must be rendered inside <Tabs>.`);
  }
  return ctx;
}

export function Tabs({
  className,
  value,
  defaultValue,
  onValueChange,
  children,
  ...props
}: TabsProps) {
  const baseId = useLabelId();
  const [current, setCurrent] = useControllableState<string>({
    value,
    defaultValue: defaultValue ?? "",
    onChange: onValueChange,
    name: "Tabs",
  });

  const ctx = React.useMemo<TabsContextValue>(
    () => ({ value: current, setValue: setCurrent, baseId }),
    [current, setCurrent, baseId]
  );

  return (
    <TabsCtx.Provider value={ctx}>
      <div className={cn("w-full", className)} {...props}>
        {children}
      </div>
    </TabsCtx.Provider>
  );
}

/** Collect the tab values currently rendered inside the list. */
function collectTabValues(list: HTMLElement | null): string[] {
  if (!list) return [];
  return Array.from(list.querySelectorAll<HTMLElement>('[data-ellora-tab]'))
    .map((el) => el.dataset.value ?? "")
    .filter(Boolean);
}

export interface TabsListProps
  extends Omit<React.HTMLAttributes<HTMLDivElement>, "onKeyDown"> {
  /** Visual: `tabs` (bottom border) or `pills` (soft media). */
  variant?: "tabs" | "pills";
}

export function TabsList({
  className,
  variant = "tabs",
  children,
  ...props
}: TabsListProps) {
  const { value, setValue } = useTabsContext("TabsList");
  const listRef = React.useRef<HTMLDivElement>(null);

  const focusValue = (next: string) => {
    setValue(next);
    const el = listRef.current?.querySelector<HTMLElement>(
      `[data-ellora-tab][data-value="${next}"]`
    );
    el?.focus();
  };

  const onKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    const values = collectTabValues(listRef.current);
    if (values.length === 0) return;

    const index = values.indexOf(value);
    const current = index === -1 ? 0 : index;

    switch (event.key) {
      case "ArrowLeft":
      case "ArrowUp":
        event.preventDefault();
        focusValue(values[(current - 1 + values.length) % values.length]);
        break;
      case "ArrowRight":
      case "ArrowDown":
        event.preventDefault();
        focusValue(values[(current + 1) % values.length]);
        break;
      case "Home":
        event.preventDefault();
        focusValue(values[0]);
        break;
      case "End":
        event.preventDefault();
        focusValue(values[values.length - 1]);
        break;
    }
  };

  return (
    <div
      ref={listRef}
      role="tablist"
      aria-orientation="horizontal"
      onKeyDown={onKeyDown}
      className={cn(
        variant === "tabs"
          ? "flex w-fit max-w-full items-center gap-1 border-b border-line"
          : "inline-flex items-center gap-1 rounded-lg bg-soft p-1",
        className
      )}
      {...props}
    >
      {children}
    </div>
  );
}

export interface TabsTriggerProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  value: string;
}

export function TabsTrigger({
  className,
  value,
  children,
  ...props
}: TabsTriggerProps) {
  const { value: selected, setValue, baseId } = useTabsContext("TabsTrigger");
  const isActive = selected === value;

  return (
    <button
      type="button"
      role="tab"
      id={tabsId(baseId, "tab", value)}
      aria-selected={isActive}
      aria-controls={tabsId(baseId, "panel", value)}
      data-ellora-tab
      data-value={value}
      tabIndex={isActive ? 0 : -1}
      onClick={() => setValue(value)}
      className={cn(
        "inline-flex select-none items-center justify-center whitespace-nowrap",
        "text-sm font-medium transition-colors",
        focusRingInset,
        isActive ? "text-foreground" : "text-muted hover:text-foreground",
        className
      )}
      {...props}
    >
      {children}
    </button>
  );
}

export interface TabsContentProps
  extends React.HTMLAttributes<HTMLDivElement> {
  value: string;
}

export function TabsContent({
  className,
  value,
  children,
  ...props
}: TabsContentProps) {
  const ctx = useTabsContext("TabsContent");

  if (ctx.value !== value) {
    return null;
  }

  return (
    <div
      role="tabpanel"
      id={tabsId(ctx.baseId, "panel", value)}
      aria-labelledby={tabsId(ctx.baseId, "tab", value)}
      tabIndex={0}
      className={cn(
        "outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-foreground",
        className
      )}
      {...props}
    >
      {children}
    </div>
  );
}

function tabsId(baseId: string, kind: "tab" | "panel", value: string): string {
  return `${baseId}-${kind}-${value}`;
}
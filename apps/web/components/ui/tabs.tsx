"use client";

import * as React from "react";

import { cn } from "@/lib/cn";

export interface TabsProps {
  defaultValue?: string;
  tabs: { value: string; label: string }[];
  className?: string;
  children?: React.ReactNode;
}

export function Tabs({ defaultValue, tabs, className }: TabsProps) {
  const [active, setActive] = React.useState(
    defaultValue ?? tabs[0]?.value
  );

  return (
    <div
      role="tablist"
      aria-label="Tabs"
      className={cn("inline-flex gap-1 rounded-lg border border-line bg-soft p-1", className)}
    >
      {tabs.map((tab) => (
        <button
          key={tab.value}
          type="button"
          role="tab"
          aria-selected={active === tab.value}
          onClick={() => setActive(tab.value)}
          className={cn(
            "rounded-md px-3.5 py-1.5 text-sm font-medium transition-colors",
            "outline-none focus-visible:ring-2 focus-visible:ring-foreground focus-visible:ring-offset-1 focus-visible:ring-offset-soft",
            active === tab.value
              ? "bg-surface text-foreground shadow-[0_1px_2px_rgba(0,0,0,0.08)]"
              : "text-muted hover:text-foreground"
          )}
        >
          {tab.label}
        </button>
      ))}
    </div>
  );
}
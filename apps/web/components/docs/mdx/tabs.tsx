"use client";

import { useState } from "react";

import { cn } from "@/lib/cn";

interface TabsProps {
  tabs: string[];
  children: React.ReactNode[];
}

export function Tabs({
  tabs,
  children,
}: TabsProps) {
  const [active, setActive] = useState(0);

  return (
    <div className="my-6 overflow-hidden rounded-xl border border-line bg-surface">
      <div
        role="tablist"
        aria-label="Tabs"
        className="flex overflow-x-auto border-b border-line bg-soft/50"
      >
        {tabs.map((tab, index) => (
          <button
            key={tab}
            type="button"
            role="tab"
            aria-selected={active === index}
            onClick={() => setActive(index)}
            className={cn(
              "relative px-5 py-3 text-sm font-medium transition-colors",
              "outline-none focus-visible:ring-2 focus-visible:ring-foreground focus-visible:ring-inset",
              active === index
                ? "text-foreground"
                : "text-faint hover:text-muted"
            )}
          >
            {tab}
            {active === index && (
              <span className="absolute inset-x-3 -bottom-px h-0.5 bg-foreground" />
            )}
          </button>
        ))}
      </div>

      <div className="p-6 [&_p]:my-3 [&_p]:text-[15px] [&_p]:leading-7">
        {children[active]}
      </div>
    </div>
  );
}
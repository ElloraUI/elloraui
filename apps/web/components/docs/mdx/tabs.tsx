"use client";

import { useId, useState, type KeyboardEvent } from "react";

import { cn } from "@/lib/cn";

interface TabsProps {
  tabs: string[];
  children: React.ReactNode[];
}

export function Tabs({ tabs, children }: TabsProps) {
  const [active, setActive] = useState(0);
  const uid = useId();

  function handleKeyDown(event: KeyboardEvent<HTMLButtonElement>) {
    let next = active;

    if (event.key === "ArrowRight" || event.key === "ArrowDown") {
      next = (active + 1) % tabs.length;
    } else if (event.key === "ArrowLeft" || event.key === "ArrowUp") {
      next = (active - 1 + tabs.length) % tabs.length;
    } else if (event.key === "Home") {
      next = 0;
    } else if (event.key === "End") {
      next = tabs.length - 1;
    } else {
      return;
    }

    event.preventDefault();
    setActive(next);
    document.getElementById(`${uid}-tab-${next}`)?.focus();
  }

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
            id={`${uid}-tab-${index}`}
            type="button"
            role="tab"
            aria-selected={active === index}
            aria-controls={`${uid}-panel-${index}`}
            tabIndex={active === index ? 0 : -1}
            onClick={() => setActive(index)}
            onKeyDown={handleKeyDown}
            className={cn(
              "relative px-5 py-3 text-[13.5px] font-medium transition-colors",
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

      {tabs.map((tab, index) => (
        <div
          key={tab}
          id={`${uid}-panel-${index}`}
          role="tabpanel"
          aria-labelledby={`${uid}-tab-${index}`}
          hidden={active !== index}
          className="p-6 [&_p]:my-3 [&_p]:text-[15px] [&_p]:leading-[1.7]"
        >
          {children[index]}
        </div>
      ))}
    </div>
  );
}

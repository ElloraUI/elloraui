"use client";

import { useState } from "react";

import { CodePane } from "@/components/marketing/shared/code-pane";

import { cn } from "@/lib/cn";

import { registryEntries } from "./registry.constants";

export function RegistryWorkbench() {
  const [activeId, setActiveId] = useState(registryEntries[0].id);

  const active =
    registryEntries.find((entry) => entry.id === activeId) ??
    registryEntries[0];

  return (
    <div className="overflow-hidden rounded-2xl border border-line bg-surface shadow-[0_0_0_1px_rgba(0,0,0,0.02),0_24px_64px_-24px_rgba(0,0,0,0.22)]">
      <div className="flex items-center justify-between border-b border-line px-5 py-3.5">
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-1.5">
            <span className="h-3 w-3 rounded-full bg-line-strong/90" />
            <span className="h-3 w-3 rounded-full bg-line-strong/60" />
            <span className="h-3 w-3 rounded-full bg-line-strong/40" />
          </div>

          <div className="flex items-center gap-2 font-mono text-xs text-faint">
            <span className="text-muted">~/registry</span>
            <span className="text-line-strong">/</span>
            <span className="text-foreground">{active.name.toLowerCase()}</span>
          </div>
        </div>

        <div className="flex items-center gap-2 font-mono text-[11px] text-muted">
          <span className="relative flex h-1.5 w-1.5">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-success opacity-50" />
            <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-success" />
          </span>
          <span>registry — live</span>
        </div>
      </div>

      <div className="grid lg:grid-cols-[160px_1fr]">
        <aside className="border-b border-line bg-raised/60 p-2.5 lg:border-b-0 lg:border-r">
          <p className="px-2.5 pb-2 pt-1 font-mono text-[10px] uppercase tracking-[0.18em] text-faint">
            Components
          </p>

          <div className="flex gap-0.5 overflow-x-auto lg:flex-col lg:gap-1">
            {registryEntries.map((entry) => (
              <button
                key={entry.id}
                type="button"
                onClick={() => setActiveId(entry.id)}
                aria-pressed={entry.id === activeId}
                className={cn(
                  "flex shrink-0 items-center gap-2 rounded-md px-2.5 py-1.5 text-left font-mono text-xs transition-colors",
                  entry.id === activeId
                    ? "bg-soft text-foreground"
                    : "text-muted hover:bg-soft/60 hover:text-foreground"
                )}
              >
                <span
                  aria-hidden="true"
                  className={cn(
                    "h-1 w-1 shrink-0 rounded-full transition-colors",
                    entry.id === activeId ? "bg-foreground" : "bg-line-strong"
                  )}
                />
                {entry.name.toLowerCase()}
              </button>
            ))}
          </div>
        </aside>

        <div>
          <div className="flex items-center justify-between border-b border-line bg-raised/60 px-4 py-2">
            <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-faint">
              Preview
            </span>
            <span className="font-mono text-[11px] text-muted">
              {active.name}
            </span>
          </div>

          <div className="flex min-h-[240px] items-center justify-center bg-soft px-8 py-10">
            {active.render()}
          </div>

          <div className="border-t border-line bg-code text-code-foreground">
            <CodePane title={active.filename} code={active.code} />
          </div>
        </div>
      </div>
    </div>
  );
}
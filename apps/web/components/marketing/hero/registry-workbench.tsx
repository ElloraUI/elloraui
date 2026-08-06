"use client";

import { useState } from "react";

import { CodePane } from "@/components/marketing/shared/code-pane";

import { registryEntries } from "./registry.constants";

export function RegistryWorkbench() {
  const [activeId, setActiveId] = useState(registryEntries[0].id);

  const active =
    registryEntries.find((entry) => entry.id === activeId) ??
    registryEntries[0];

  return (
    <div className="overflow-hidden rounded-2xl border border-line bg-surface shadow-[0_32px_80px_-32px_rgba(0,0,0,0.16)]">
      <div className="flex items-center justify-between border-b border-line px-5 py-3.5">
        <div className="flex items-center gap-2 font-mono text-xs text-faint">
          <span className="text-muted">~/registry</span>
          <span className="text-line-strong">/</span>
          <span className="text-foreground">{active.name.toLowerCase()}</span>
        </div>

        <div className="flex items-center gap-2 font-mono text-[11px] text-muted">
          <span className="relative flex h-1.5 w-1.5">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-success opacity-50" />
            <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-success" />
          </span>
          <span>registry — live</span>
        </div>
      </div>

      <div className="grid lg:grid-cols-[150px_1fr]">
        <div className="flex gap-1 overflow-x-auto border-b border-line p-2 lg:flex-col lg:gap-0.5 lg:border-b-0 lg:border-r lg:p-2.5">
          {registryEntries.map((entry) => (
            <button
              key={entry.id}
              type="button"
              onClick={() => setActiveId(entry.id)}
              className={[
                "whitespace-nowrap rounded-lg px-3 py-2 text-left font-mono text-xs transition-colors",
                entry.id === activeId
                  ? "bg-soft text-foreground"
                  : "text-muted hover:text-foreground",
              ].join(" ")}
            >
              {entry.name.toLowerCase()}
            </button>
          ))}
        </div>

        <div>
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
"use client";

import { useState } from "react";
import { Code2, Copy, Check, Terminal } from "lucide-react";

import { CodePane } from "@/components/marketing/shared/code-pane";

import { cn } from "@/lib/cn";

import { registryEntries } from "./registry.constants";

export function RegistryWorkbench() {
  const [activeId, setActiveId] = useState(registryEntries[0].id);
  const [copied, setCopied] = useState(false);

  const active =
    registryEntries.find((entry) => entry.id === activeId) ??
    registryEntries[0];

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(active.code);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  }

  return (
    <div className="overflow-hidden rounded-2xl border border-line bg-surface shadow-[0_0_0_1px_rgba(0,0,0,0.02),0_32px_100px_-32px_rgba(0,0,0,0.24)]">

      {/* Window header */}
      <div className="flex items-center justify-between border-b border-line bg-surface px-4 py-3.5 sm:px-5">
        <div className="flex min-w-0 items-center gap-4">
          <div className="flex shrink-0 items-center gap-1.5">
            <span className="h-3 w-3 rounded-full bg-[#ff5f57]" />
            <span className="h-3 w-3 rounded-full bg-[#febc2e]" />
            <span className="h-3 w-3 rounded-full bg-[#28c840]" />
          </div>

          <div className="hidden items-center gap-2 font-mono text-xs text-muted sm:flex">
            <Terminal className="h-3.5 w-3.5" />
            <span>elloraui</span>
            <span className="text-line-strong">/</span>
            <span className="text-foreground">
              {active.name.toLowerCase()}.tsx
            </span>
          </div>
        </div>

        <div className="flex items-center gap-2 rounded-full border border-line bg-soft px-2.5 py-1">
          <span className="relative flex h-1.5 w-1.5">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-success opacity-50" />
            <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-success" />
          </span>

          <span className="text-[10px] font-medium text-muted">
            Live preview
          </span>
        </div>
      </div>

      {/* Workbench */}
      <div className="grid lg:grid-cols-[190px_minmax(0,1fr)]">

        {/* Sidebar */}
        <aside className="border-b border-line bg-raised/50 p-3 lg:border-b-0 lg:border-r">
          <div className="mb-3 flex items-center justify-between px-2">
            <span className="text-[10px] font-semibold uppercase tracking-[0.18em] text-faint">
              Components
            </span>

            <span className="font-mono text-[10px] text-faint">
              {String(registryEntries.length).padStart(2, "0")}
            </span>
          </div>

          <div className="flex gap-1 overflow-x-auto pb-1 lg:flex-col lg:overflow-visible">
            {registryEntries.map((entry) => {
              const selected = entry.id === activeId;

              return (
                <button
                  key={entry.id}
                  type="button"
                  onClick={() => setActiveId(entry.id)}
                  aria-pressed={selected}
                  className={cn(
                    "group flex shrink-0 items-center gap-2.5 rounded-lg px-3 py-2.5 text-left text-xs transition-all duration-200",
                    selected
                      ? "bg-blue-500/[0.09] text-blue-600 dark:text-blue-400"
                      : "text-muted hover:bg-soft hover:text-foreground"
                  )}
                >
                  <span
                    className={cn(
                      "h-1.5 w-1.5 shrink-0 rounded-full transition-colors",
                      selected
                        ? "bg-blue-500"
                        : "bg-line-strong group-hover:bg-muted"
                    )}
                  />

                  <span className="font-medium">
                    {entry.name}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="mt-5 hidden border-t border-line pt-4 lg:block">
            <div className="flex items-center gap-2 px-2 text-faint">
              <Code2 className="h-3.5 w-3.5" />
              <span className="text-[10px] font-medium">
                React components
              </span>
            </div>
          </div>
        </aside>

        {/* Preview and code */}
        <div className="min-w-0">

          {/* Preview header */}
          <div className="flex items-center justify-between border-b border-line bg-raised/30 px-4 py-3 sm:px-5">
            <div className="flex items-center gap-2">
              <span className="text-xs font-medium text-foreground">
                Preview
              </span>

              <span className="rounded-md border border-line bg-surface px-1.5 py-0.5 text-[9px] font-medium text-faint">
                INTERACTIVE
              </span>
            </div>

            <span className="font-mono text-[10px] text-muted">
              {active.name}
            </span>
          </div>

          {/* Live component */}
          <div className="relative flex min-h-[280px] items-center justify-center overflow-hidden bg-soft px-6 py-12 sm:min-h-[320px]">

            {/* Preview background grid */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 opacity-[0.35]"
              style={{
                backgroundImage:
                  "radial-gradient(circle, var(--color-line-strong) 1px, transparent 1px)",
                backgroundSize: "24px 24px",
              }}
            />

            <div className="relative z-10 flex w-full items-center justify-center">
              {active.render()}
            </div>
          </div>

          {/* Code section */}
          <div className="border-t border-line bg-code text-code-foreground">

            <div className="flex items-center justify-between border-b border-white/[0.06] px-4 py-3 sm:px-5">
              <div className="flex items-center gap-2">
                <Code2 className="h-3.5 w-3.5 text-white/50" />

                <span className="font-mono text-[10px] text-white/60">
                  {active.filename}
                </span>
              </div>

              <button
                type="button"
                onClick={handleCopy}
                className="inline-flex items-center gap-1.5 rounded-md px-2 py-1 text-[10px] text-white/50 transition-colors hover:bg-white/[0.06] hover:text-white"
              >
                {copied ? (
                  <>
                    <Check className="h-3 w-3" />
                    Copied
                  </>
                ) : (
                  <>
                    <Copy className="h-3 w-3" />
                    Copy code
                  </>
                )}
              </button>
            </div>

            <CodePane
              title={active.filename}
              code={active.code}
            />
          </div>
        </div>
      </div>

      {/* Footer */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-line bg-surface px-4 py-3 sm:px-5">
        <span className="text-[10px] text-faint">
          Built with React + TypeScript
        </span>

        <span className="inline-flex items-center gap-1.5 text-[10px] font-medium text-muted">
          <span className="h-1.5 w-1.5 rounded-full bg-success" />
          Ready to use
        </span>
      </div>
    </div>
  );
}
"use client";

import { RotateCcw } from "lucide-react";
import { useId, useState, type KeyboardEvent, type ReactNode } from "react";

import { cn } from "@/lib/cn";

interface PreviewTabsProps {
  preview: ReactNode;
  /** Server-rendered code block. When omitted, the tab bar is hidden. */
  code?: ReactNode;
  label?: string;
  className?: string;
}

type Tab = "preview" | "code";

const tabs: { id: Tab; label: string }[] = [
  { id: "preview", label: "Preview" },
  { id: "code", label: "Code" },
];

export function PreviewTabs({
  preview,
  code,
  label,
  className,
}: PreviewTabsProps) {
  const [tab, setTab] = useState<Tab>("preview");
  const [replayKey, setReplayKey] = useState(0);
  const uid = useId();

  const hasCode = Boolean(code);

  function handleKeyDown(event: KeyboardEvent<HTMLButtonElement>) {
    const current = tabs.findIndex((item) => item.id === tab);
    let next = current;

    if (event.key === "ArrowRight" || event.key === "ArrowDown") {
      next = (current + 1) % tabs.length;
    } else if (event.key === "ArrowLeft" || event.key === "ArrowUp") {
      next = (current - 1 + tabs.length) % tabs.length;
    } else if (event.key === "Home") {
      next = 0;
    } else if (event.key === "End") {
      next = tabs.length - 1;
    } else {
      return;
    }

    event.preventDefault();
    setTab(tabs[next].id);
    document.getElementById(`${uid}-${tabs[next].id}-tab`)?.focus();
  }

  return (
    <div className={cn("my-8", className)}>
      {hasCode && (
        <div
          role="tablist"
          aria-label="Preview or code"
          className="mb-3 inline-flex items-center gap-1 rounded-lg border border-line bg-soft/60 p-1"
        >
          {tabs.map((item) => {
            const selected = tab === item.id;

            return (
              <button
                key={item.id}
                id={`${uid}-${item.id}-tab`}
                type="button"
                role="tab"
                aria-selected={selected}
                aria-controls={`${uid}-${item.id}-panel`}
                tabIndex={selected ? 0 : -1}
                onClick={() => setTab(item.id)}
                onKeyDown={handleKeyDown}
                className={cn(
                  "rounded-md px-3 py-1 text-[13px] font-medium transition-colors",
                  "outline-none focus-visible:ring-2 focus-visible:ring-foreground focus-visible:ring-offset-1 focus-visible:ring-offset-soft",
                  selected
                    ? "bg-surface text-foreground shadow-xs"
                    : "text-muted hover:text-foreground"
                )}
              >
                {item.label}
              </button>
            );
          })}
        </div>
      )}

      <div
        id={`${uid}-preview-panel`}
        role="tabpanel"
        aria-labelledby={hasCode ? `${uid}-preview-tab` : undefined}
        aria-label={!hasCode ? (label ?? "Live component preview") : undefined}
        hidden={hasCode && tab !== "preview"}
        className="relative overflow-hidden rounded-xl border border-line bg-surface"
      >
        <div
          aria-hidden="true"
          className="dot-grid pointer-events-none absolute inset-0 opacity-70 [mask-image:radial-gradient(ellipse_at_center,black_30%,transparent_85%)]"
          style={{ backgroundSize: "24px 24px" }}
        />

        <div className="absolute right-3 top-3 z-raised flex items-center gap-2">
          <button
            type="button"
            onClick={() => setReplayKey((key) => key + 1)}
            aria-label="Replay preview"
            className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-muted transition-colors hover:bg-soft hover:text-foreground focus-visible:ring-2 focus-visible:ring-foreground"
          >
            <RotateCcw className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <div
          key={replayKey}
          className="relative flex min-h-[320px] w-full items-center justify-center px-6 py-16 sm:px-10"
        >
          {preview}
        </div>
      </div>

      {hasCode && (
        <div
          id={`${uid}-code-panel`}
          role="tabpanel"
          aria-labelledby={`${uid}-code-tab`}
          hidden={tab !== "code"}
          className="[&_figure]:my-0"
        >
          {code}
        </div>
      )}
    </div>
  );
}

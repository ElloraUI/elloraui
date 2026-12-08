"use client";

import { RotateCcw } from "lucide-react";
import { useState, type ReactNode } from "react";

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

  const hasCode = Boolean(code);

  return (
    <div className={cn("my-8", className)}>
      {hasCode && (
        <div
          role="tablist"
          aria-label="Preview or code"
          className="mb-3 flex gap-5"
        >
          {tabs.map((item) => (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={tab === item.id}
              onClick={() => setTab(item.id)}
              className={cn(
                "text-[15px] font-medium transition-colors",
                tab === item.id
                  ? "text-foreground"
                  : "text-faint hover:text-muted"
              )}
            >
              {item.label}
            </button>
          ))}
        </div>
      )}

      <div
        role="tabpanel"
        hidden={tab !== "preview"}
        aria-label={label ?? "Live component preview"}
        className="relative overflow-hidden rounded-xl border border-line bg-surface"
      >
        {/* Dot grid, faded toward the edges */}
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
            className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-muted transition-colors hover:bg-soft hover:text-foreground"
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
        <div hidden={tab !== "code"} role="tabpanel" className="[&_figure]:my-0">
          {code}
        </div>
      )}
    </div>
  );
}

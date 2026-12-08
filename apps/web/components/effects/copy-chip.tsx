"use client";

import { Check, Copy, TriangleAlert } from "lucide-react";
import { useState } from "react";

import { cn } from "@/lib/cn";

type Status = "idle" | "copied" | "error";

export interface CopyChipProps {
  value: string;
  /** Accessible name for the copy button, e.g. "Copy install command". */
  label?: string;
  className?: string;
}

/**
 * Compact install command with a copy action and a polite live status. The
 * command truncates instead of forcing the page to scroll on narrow screens.
 */
export function CopyChip({
  value,
  label = "Copy command",
  className,
}: CopyChipProps) {
  const [status, setStatus] = useState<Status>("idle");

  async function copy() {
    try {
      await navigator.clipboard.writeText(value);
      setStatus("copied");
      window.setTimeout(() => setStatus("idle"), 1800);
    } catch {
      setStatus("error");
      window.setTimeout(() => setStatus("idle"), 2400);
    }
  }

  return (
    <div
      className={cn(
        "inline-flex h-10 max-w-full items-center gap-2 rounded-lg border border-line bg-surface/80 py-1 pl-3 pr-1 shadow-sm backdrop-blur-sm",
        className
      )}
    >
      <span aria-hidden="true" className="shrink-0 font-mono text-xs text-faint">
        $
      </span>
      <code className="min-w-0 truncate font-mono text-xs text-foreground">
        {value}
      </code>

      <button
        type="button"
        onClick={copy}
        aria-label={label}
        className="inline-flex size-8 shrink-0 items-center justify-center rounded-md text-faint transition-colors hover:bg-soft hover:text-foreground focus-visible:ring-2 focus-visible:ring-foreground focus-visible:ring-offset-2 focus-visible:ring-offset-background"
      >
        {status === "copied" ? (
          <Check className="size-3.5" aria-hidden="true" />
        ) : status === "error" ? (
          <TriangleAlert className="size-3.5" aria-hidden="true" />
        ) : (
          <Copy className="size-3.5" aria-hidden="true" />
        )}
      </button>

      <span role="status" aria-live="polite" className="sr-only">
        {status === "copied"
          ? "Copied to clipboard"
          : status === "error"
            ? "Could not copy"
            : ""}
      </span>
    </div>
  );
}

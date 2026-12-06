"use client";

import { useState } from "react";

import { ArrowUpRight, Check } from "lucide-react";
import Link from "next/link";

import { CodePane } from "@/components/marketing/shared/code-pane";

import { cn } from "@/lib/cn";

import {
  getPlaygroundEntry,
  playgroundEntries,
  type PlaygroundId,
} from "./playground.constants";

interface WorkbenchProps {
  compact?: boolean;
}

function ControlGroup({
  label,
  options,
  value,
  onChange,
}: {
  label: string;
  options: { label: string; value: string }[];
  value: string;
  onChange: (value: string) => void;
}) {
  if (options.length === 0) {
    return null;
  }

  return (
    <div className="flex flex-wrap items-center gap-2">
      <span className="mr-1 font-mono text-[10px] uppercase tracking-[0.16em] text-faint">
        {label}
      </span>

      <div className="flex flex-wrap gap-1 rounded-lg border border-line bg-surface p-0.5">
        {options.map((option) => {
          const selected = option.value === value;

          return (
            <button
              key={option.value}
              type="button"
              onClick={() => onChange(option.value)}
              aria-pressed={selected}
              className={cn(
                "rounded-md px-2.5 py-1 text-xs font-medium transition-colors duration-150",
                selected
                  ? "bg-foreground text-background"
                  : "text-muted hover:bg-soft hover:text-foreground"
              )}
            >
              {option.label}
            </button>
          );
        })}
      </div>
    </div>
  );
}

export function ComponentWorkbench({ compact = false }: WorkbenchProps) {
  const [activeId, setActiveId] = useState<PlaygroundId>("button");
  const [variant, setVariant] = useState("primary");
  const [size, setSize] = useState("md");

  const entry = getPlaygroundEntry(activeId);
  const state = { variant, size };

  function selectComponent(id: PlaygroundId) {
    const next = getPlaygroundEntry(id);
    setActiveId(id);
    setVariant(next.defaultVariant);
    setSize(next.defaultSize);
  }

  return (
    <div className="overflow-hidden rounded-2xl border border-line bg-surface shadow-[0_1px_2px_rgba(10,10,11,0.04),0_32px_80px_-48px_rgba(10,10,11,0.28)]">
      <div className="flex items-center justify-between gap-4 border-b border-line px-4 py-3">
        <div className="flex min-w-0 items-center gap-3">
          <div className="flex shrink-0 items-center gap-1.5" aria-hidden="true">
            <span className="size-2.5 rounded-full bg-line-strong/90" />
            <span className="size-2.5 rounded-full bg-line-strong/60" />
            <span className="size-2.5 rounded-full bg-line-strong/40" />
          </div>

          <div className="flex min-w-0 items-center gap-1.5 font-mono text-[11px] text-faint">
            <span className="hidden text-muted sm:inline">~/registry</span>
            <span className="hidden text-line-strong sm:inline">/</span>
            <span className="truncate text-foreground">
              {entry.name.toLowerCase()}
            </span>
          </div>
        </div>

        <span className="flex shrink-0 items-center gap-1.5 font-mono text-[10px] text-muted">
          <span className="relative flex size-1.5">
            <span className="absolute inline-flex size-full animate-ping rounded-full bg-success opacity-50" />
            <span className="relative inline-flex size-1.5 rounded-full bg-success" />
          </span>
          live
        </span>
      </div>

      <div
        className={cn(
          "grid",
          compact
            ? "sm:grid-cols-[148px_1fr]"
            : "md:grid-cols-[208px_1fr]"
        )}
      >
        <aside className="border-b border-line bg-raised/60 p-2.5 sm:border-b-0 sm:border-r">
          <p className="px-2.5 pb-2 pt-1 font-mono text-[10px] uppercase tracking-[0.18em] text-faint">
            Components
          </p>

          <div
            role="group"
            aria-label="Choose a component"
            className="flex gap-1 overflow-x-auto pb-0.5 sm:flex-col sm:overflow-visible sm:pb-0"
          >
            {playgroundEntries.map((item) => {
              const selected = item.id === activeId;

              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => selectComponent(item.id)}
                  aria-pressed={selected}
                  className={cn(
                    "flex shrink-0 items-center gap-2 rounded-md px-2.5 py-1.5 text-left font-mono text-xs transition-colors duration-150 sm:w-full",
                    selected
                      ? "bg-soft text-foreground"
                      : "text-muted hover:bg-soft/60 hover:text-foreground"
                  )}
                >
                  <span
                    aria-hidden="true"
                    className={cn(
                      "size-1 shrink-0 rounded-full transition-colors",
                      selected ? "bg-foreground" : "bg-line-strong"
                    )}
                  />
                  {item.name.toLowerCase()}
                </button>
              );
            })}
          </div>

          {!compact && (
            <div className="mt-6 hidden rounded-lg border border-line bg-surface p-3 sm:block">
              <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-faint">
                Rendered from
              </p>
              <p className="mt-1.5 font-mono text-[11px] leading-5 text-muted">
                @elloraui/ui
              </p>
            </div>
          )}
        </aside>

        <div className="min-w-0">
          <div className="flex items-center justify-between gap-4 border-b border-line bg-raised/40 px-4 py-2">
            <span className="truncate font-mono text-[11px] text-muted">
              {entry.filename}
            </span>

            {!compact && (
              <Link
                href={entry.docsHref}
                className="inline-flex shrink-0 items-center gap-1 text-xs font-medium text-muted transition-colors hover:text-foreground"
              >
                Docs
                <ArrowUpRight className="size-3.5" />
              </Link>
            )}
          </div>

          <div
            className={cn(
              "flex items-center justify-center bg-soft px-6",
              compact ? "min-h-[210px] py-8" : "min-h-[280px] py-12"
            )}
          >
            {entry.render(state)}
          </div>

          <div className="flex flex-wrap items-center gap-x-5 gap-y-2 border-t border-line px-4 py-3">
            <ControlGroup
              label="Variant"
              options={entry.variants}
              value={variant}
              onChange={setVariant}
            />

            <ControlGroup
              label="Size"
              options={entry.sizes}
              value={size}
              onChange={setSize}
            />

            {!compact && (
              <span className="ml-auto hidden items-center gap-1.5 font-mono text-[10px] text-faint lg:flex">
                <Check className="size-3 text-success" />
                interactive
              </span>
            )}
          </div>

          <div className="border-t border-line bg-code text-code-foreground">
            <CodePane
              title={entry.filename}
              code={entry.code(state)}
              bodyClassName={compact ? "max-h-[220px] overflow-y-auto" : "max-h-[320px] overflow-y-auto"}
            />
          </div>
        </div>
      </div>
    </div>
  );
}

export function RegistryWorkbench() {
  return <ComponentWorkbench compact />;
}

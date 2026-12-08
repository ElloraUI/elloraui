"use client";

import { useMemo, useState } from "react";
import {
  AnimatePresence,
  motion,
} from "framer-motion";

import {
  Code2,
  Copy,
  Check,
  Terminal,
  Search,
  Eye,
  ChevronRight,
  Command,
  Layers3,
  PanelLeft,
  Monitor,
  Smartphone,
  Maximize2,
  ExternalLink,
  Link,
} from "lucide-react";

import { CodePane } from "@/components/marketing/shared/code-pane";
import { cn } from "@/lib/cn";
import { registryEntries } from "./registry.constants";

type Viewport = "desktop" | "mobile";

export function RegistryWorkbench() {
  const [activeId, setActiveId] = useState(registryEntries[0].id);
  const [copied, setCopied] = useState(false);
  const [search, setSearch] = useState("");
  const [viewport, setViewport] = useState<Viewport>("desktop");

  const active =
    registryEntries.find((entry) => entry.id === activeId) ??
    registryEntries[0];

  const filteredEntries = useMemo(
    () =>
      registryEntries.filter((entry) =>
        entry.name.toLowerCase().includes(search.toLowerCase()),
      ),
    [search],
  );

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(active.code);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  }

  function selectComponent(id: string) {
    setActiveId(id);
    setCopied(false);
  }

  return (
    <div className="group/workbench relative mx-auto w-full overflow-hidden rounded-2xl border border-line bg-surface shadow-[0_30px_100px_-35px_rgba(0,0,0,0.22),0_2px_8px_rgba(0,0,0,0.04)]">

      {/* Application chrome */}
      <div className="flex h-14 items-center justify-between border-b border-line bg-surface px-4 sm:px-6">

        <div className="flex min-w-0 items-center gap-4">

          <div className="flex shrink-0 items-center gap-1.5">
            <span className="h-3 w-3 rounded-full bg-[#ff5f57]" />
            <span className="h-3 w-3 rounded-full bg-[#febc2e]" />
            <span className="h-3 w-3 rounded-full bg-[#28c840]" />
          </div>

          <div className="hidden h-5 w-px bg-line sm:block" />

          <div className="flex min-w-0 items-center gap-2 text-xs">

            <Layers3 className="h-3.5 w-3.5 shrink-0 text-blue-500" />

            <span className="font-semibold tracking-tight text-foreground">
              elloraUI
            </span>

            <ChevronRight className="h-3 w-3 shrink-0 text-faint" />

            <span className="truncate text-muted">
              Component Registry
            </span>

          </div>
        </div>

        <div className="flex shrink-0 items-center gap-3">

          <span className="hidden rounded-md border border-line bg-raised px-2 py-1 font-mono text-[10px] text-muted sm:inline-flex">
            v0.1.0
          </span>

          <div className="flex items-center gap-2 rounded-full border border-emerald-500/20 bg-emerald-500/[0.06] px-2.5 py-1">

            <span className="relative flex h-1.5 w-1.5">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-500 opacity-40" />
              <span className="relative h-1.5 w-1.5 rounded-full bg-emerald-500" />
            </span>

            <span className="text-[10px] font-medium text-emerald-600 dark:text-emerald-400">
              Live
            </span>

          </div>
        </div>
      </div>

      {/* Workspace */}
      <div className="grid min-w-0 lg:grid-cols-[220px_minmax(0,1fr)]">

        {/* Component explorer */}
        <aside className="border-b border-line bg-raised/30 lg:border-b-0 lg:border-r">

          <div className="flex items-center justify-between px-5 pb-3 pt-5">

            <div className="flex items-center gap-2">
              <PanelLeft className="h-3.5 w-3.5 text-faint" />

              <span className="text-[10px] font-semibold uppercase tracking-[0.16em] text-muted">
                Explorer
              </span>
            </div>

            <span className="font-mono text-[10px] text-faint">
              {String(registryEntries.length).padStart(2, "0")}
            </span>

          </div>

          {/* Search */}
          <div className="px-3 pb-4">

            <div className="flex h-9 items-center gap-2 rounded-md border border-line bg-surface px-2.5 transition-colors focus-within:border-blue-500/50">

              <Search className="h-3.5 w-3.5 shrink-0 text-faint" />

              <input
                type="text"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Find component..."
                aria-label="Search components"
                className="min-w-0 flex-1 bg-transparent text-xs text-foreground outline-none placeholder:text-faint"
              />

              <kbd className="hidden rounded border border-line bg-raised px-1 py-0.5 font-mono text-[9px] text-faint sm:block">
                /
              </kbd>

            </div>
          </div>

          {/* Component list */}
          <div className="px-3 pb-4">

            <div className="mb-2 flex items-center justify-between px-2">
              <span className="text-[10px] font-medium text-faint">
                UI COMPONENTS
              </span>

              <span className="text-[10px] text-faint">
                {filteredEntries.length} items
              </span>
            </div>

            <div className="flex gap-1 overflow-x-auto pb-1 lg:flex-col lg:overflow-visible">

              {filteredEntries.map((entry) => {
                const selected = entry.id === activeId;

                return (
                  <button
                    key={entry.id}
                    type="button"
                    onClick={() => selectComponent(entry.id)}
                    aria-pressed={selected}
                    className={cn(
                      "group/item relative flex shrink-0 items-center gap-2.5 rounded-md px-3 py-2.5 text-left text-xs transition-all duration-200",
                      selected
                        ? "bg-blue-500/[0.09] text-blue-600 dark:text-blue-400"
                        : "text-muted hover:bg-soft hover:text-foreground",
                    )}
                  >

                    {selected && (
                      <motion.span
                        layoutId="active-component"
                        className="absolute inset-y-1.5 left-0 w-[2px] rounded-full bg-blue-500"
                        transition={{
                          type: "spring",
                          stiffness: 400,
                          damping: 30,
                        }}
                      />
                    )}

                    <span
                      className={cn(
                        "h-1.5 w-1.5 shrink-0 rounded-full transition-colors",
                        selected
                          ? "bg-blue-500"
                          : "bg-line-strong group-hover/item:bg-muted",
                      )}
                    />

                    <span className="font-medium">
                      {entry.name}
                    </span>

                    <ChevronRight
                      className={cn(
                        "ml-auto h-3 w-3 opacity-0 transition-all",
                        selected && "translate-x-0 opacity-60",
                        "group-hover/item:translate-x-0 group-hover/item:opacity-50",
                      )}
                    />

                  </button>
                );
              })}

              {filteredEntries.length === 0 && (
                <p className="px-3 py-5 text-center text-xs text-faint">
                  No components found.
                </p>
              )}

            </div>
          </div>

          {/* Explorer footer */}
          <div className="hidden border-t border-line px-4 py-4 lg:block">

            <div className="flex items-center gap-2 text-faint">
              <Code2 className="h-3.5 w-3.5" />

              <span className="text-[10px] font-medium">
                React + TypeScript
              </span>
            </div>

            <div className="mt-3 flex items-center gap-2 text-faint">
              <Command className="h-3.5 w-3.5" />

              <span className="text-[10px]">
                Copy. Own. Customize.
              </span>
            </div>

          </div>
        </aside>

        {/* Main workspace */}
        <main className="min-w-0">

          {/* Component toolbar */}
          <div className="flex min-h-14 flex-wrap items-center justify-between gap-3 border-b border-line bg-surface px-4 py-3 sm:px-6">

            <div className="flex min-w-0 items-center gap-2">

              <span className="text-xs font-semibold text-foreground">
                {active.name}
              </span>

              <ChevronRight className="h-3 w-3 text-faint" />

              <span className="truncate font-mono text-[10px] text-muted">
                {active.filename}
              </span>

            </div>

            <div className="flex shrink-0 items-center gap-1">

              <button
                type="button"
                onClick={() => setViewport("desktop")}
                aria-label="Desktop preview"
                aria-pressed={viewport === "desktop"}
                className={cn(
                  "flex h-7 w-7 items-center justify-center rounded-md transition-colors",
                  viewport === "desktop"
                    ? "bg-blue-500/10 text-blue-600 dark:text-blue-400"
                    : "text-faint hover:bg-soft hover:text-foreground",
                )}
              >
                <Monitor className="h-3.5 w-3.5" />
              </button>

              <button
                type="button"
                onClick={() => setViewport("mobile")}
                aria-label="Mobile preview"
                aria-pressed={viewport === "mobile"}
                className={cn(
                  "flex h-7 w-7 items-center justify-center rounded-md transition-colors",
                  viewport === "mobile"
                    ? "bg-blue-500/10 text-blue-600 dark:text-blue-400"
                    : "text-faint hover:bg-soft hover:text-foreground",
                )}
              >
                <Smartphone className="h-3.5 w-3.5" />
              </button>

              <div className="mx-2 h-4 w-px bg-line" />

              <span className="hidden text-[10px] text-faint sm:block">
                Preview
              </span>

              <Eye className="ml-1 h-3.5 w-3.5 text-blue-500" />

            </div>
          </div>

          {/* Preview canvas */}
          <div className="relative min-h-[360px] overflow-hidden bg-soft px-5 py-12 sm:min-h-[420px] sm:px-8">

            {/* Ambient background */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0"
            >

              <div
                className="absolute inset-0 opacity-[0.32]"
                style={{
                  backgroundImage:
                    "radial-gradient(circle, var(--color-line-strong) 1px, transparent 1px)",
                  backgroundSize: "24px 24px",
                }}
              />

              <div className="absolute -left-20 top-1/2 h-64 w-64 -translate-y-1/2 rounded-full bg-blue-500/[0.035] blur-[90px]" />

              <div className="absolute -right-20 top-0 h-64 w-64 rounded-full bg-blue-400/[0.04] blur-[100px]" />

            </div>

            {/* Canvas metadata */}
            <div className="absolute left-5 top-4 flex items-center gap-2 sm:left-7">

              <span className="h-1.5 w-1.5 rounded-full bg-blue-500" />

              <span className="text-[9px] font-semibold uppercase tracking-[0.16em] text-faint">
                Live canvas
              </span>

            </div>

            <div className="absolute right-5 top-4 flex items-center gap-2 sm:right-7">

              <span className="font-mono text-[9px] text-faint">
                {viewport === "desktop" ? "100%" : "375px"}
              </span>

              <Maximize2 className="h-3 w-3 text-faint" />

            </div>

            {/* Preview viewport */}
            <div className="relative z-10 flex min-h-[270px] items-center justify-center pt-5">

              <AnimatePresence mode="wait">

                <motion.div
                  key={`${active.id}-${viewport}`}
                  initial={{
                    opacity: 0,
                    y: 12,
                    filter: "blur(4px)",
                  }}
                  animate={{
                    opacity: 1,
                    y: 0,
                    filter: "blur(0px)",
                  }}
                  exit={{
                    opacity: 0,
                    y: -8,
                    filter: "blur(3px)",
                  }}
                  transition={{
                    duration: 0.25,
                    ease: "easeOut",
                  }}
                  className={cn(
                    "flex w-full items-center justify-center transition-all duration-300",
                    viewport === "mobile"
                      ? "max-w-[375px] rounded-xl border border-line bg-surface/70 px-5 py-8 shadow-xl"
                      : "max-w-full px-3 py-8",
                  )}
                >
                  {active.render()}
                </motion.div>

              </AnimatePresence>

            </div>

            {/* Canvas footer */}
            <div className="absolute bottom-4 left-5 right-5 flex items-center justify-between sm:left-7 sm:right-7">

              <span className="font-mono text-[9px] text-faint">
                {active.name.toUpperCase()} / INTERACTIVE PREVIEW
              </span>

              <span className="flex items-center gap-1.5 text-[9px] text-muted">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                No dependencies required
              </span>

            </div>

          </div>

          {/* Code editor */}
          <div className="border-t border-line bg-code text-code-foreground">

            <div className="flex min-h-12 items-center justify-between gap-3 border-b border-white/[0.07] px-4 sm:px-6">

              <div className="flex min-w-0 items-center gap-2">

                <Code2 className="h-3.5 w-3.5 shrink-0 text-white/45" />

                <span className="truncate font-mono text-[10px] text-white/65">
                  {active.filename}
                </span>

              </div>

              <button
                type="button"
                onClick={handleCopy}
                className="inline-flex shrink-0 items-center gap-1.5 rounded-md px-2.5 py-1.5 text-[10px] font-medium text-white/55 transition-all hover:bg-white/[0.07] hover:text-white"
              >

                {copied ? (
                  <>
                    <Check className="h-3 w-3 text-emerald-400" />
                    Copied
                  </>
                ) : (
                  <>
                    <Copy className="h-3 w-3" />
                    Copy source
                  </>
                )}

              </button>
            </div>

            <div className="max-h-[220px] overflow-auto">

              <CodePane
                title={active.filename}
                code={active.code}
              />

            </div>

          </div>
        </main>
      </div>

      {/* Workspace footer */}
      <div className="flex min-h-11 flex-wrap items-center justify-between gap-3 border-t border-line bg-surface px-4 py-3 sm:px-6">

        <div className="flex items-center gap-3">

          <span className="flex items-center gap-1.5 text-[10px] text-muted">
            <Terminal className="h-3 w-3 text-faint" />
            React + TypeScript
          </span>

          <span className="h-3 w-px bg-line" />

          <span className="text-[10px] text-faint">
            Copy-and-own architecture
          </span>

        </div>

        <Link
          href="/docs"
          className="group/link inline-flex items-center gap-1.5 text-[10px] font-medium text-muted transition-colors hover:text-blue-500"
        >
          Explore documentation

          <ExternalLink className="h-3 w-3 transition-transform group-hover/link:-translate-y-0.5 group-hover/link:translate-x-0.5" />
        </Link>
      </div>
    </div>
  );
}
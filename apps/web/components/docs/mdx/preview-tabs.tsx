"use client";

import {
  Maximize2,
  Minimize2,
  Monitor,
  RotateCcw,
  Smartphone,
  Tablet,
} from "lucide-react";
import {
  Fragment,
  useId,
  useState,
  type KeyboardEvent,
  type ReactNode,
} from "react";

import {
  Dialog,
  DialogContent,
  DialogTitle,
} from "@elloraui/ui";

import { cn } from "@/lib/cn";

export type PreviewStage = "center" | "fill" | "scroll";

interface PreviewTabsProps {
  preview: ReactNode;
  /** Server-rendered code block. When omitted, the tab bar is hidden. */
  code?: ReactNode;
  label?: string;
  className?: string;
  /**
   * How the live preview is framed:
   * `center` centers demos on a subtle dot grid, `fill` lets a visual bleed
   * edge-to-edge with no padding, and `scroll` keeps the fixed stage height
   * with internal vertical scrolling and a bottom fade.
   */
  stage?: PreviewStage;
}

type Tab = "preview" | "code";
type Viewport = "desktop" | "tablet" | "mobile";

const tabs: { id: Tab; label: string }[] = [
  { id: "preview", label: "Preview" },
  { id: "code", label: "Code" },
];

const viewports: {
  id: Viewport;
  label: string;
  icon: typeof Monitor;
  maxWidth: string;
}[] = [
  { id: "desktop", label: "Desktop preview", icon: Monitor, maxWidth: "100%" },
  { id: "tablet", label: "Tablet preview", icon: Tablet, maxWidth: "40rem" },
  { id: "mobile", label: "Mobile preview", icon: Smartphone, maxWidth: "24.375rem" },
];

const controlClass =
  "inline-flex size-8 items-center justify-center rounded-md text-muted transition-colors hover:bg-soft hover:text-foreground focus-visible:ring-2 focus-visible:ring-foreground focus-visible:ring-inset [@media(pointer:coarse)]:size-10";

function ViewportSwitcher({
  viewport,
  onChange,
  className,
}: {
  viewport: Viewport;
  onChange: (viewport: Viewport) => void;
  className?: string;
}) {
  return (
    <div
      role="group"
      aria-label="Preview viewport"
      className={cn(
        "inline-flex items-center gap-0.5 rounded-lg border border-line bg-soft/60 p-0.5",
        className,
      )}
    >
      {viewports.map((item) => {
        const Icon = item.icon;
        const active = viewport === item.id;

        return (
          <button
            key={item.id}
            type="button"
            aria-label={item.label}
            aria-pressed={active}
            title={item.label}
            onClick={() => onChange(item.id)}
            className={cn(
              "inline-flex size-7 items-center justify-center rounded-md transition-colors",
              "outline-none focus-visible:ring-2 focus-visible:ring-foreground focus-visible:ring-inset",
              active
                ? "bg-surface text-foreground shadow-xs"
                : "text-faint hover:text-foreground",
            )}
          >
            <Icon className="size-3.5" aria-hidden="true" />
          </button>
        );
      })}
    </div>
  );
}

function StageFrame({
  stage,
  viewport,
  expanded = false,
  onReset,
  onToggleExpand,
  children,
}: {
  stage: PreviewStage;
  viewport: Viewport;
  expanded?: boolean;
  onReset: () => void;
  onToggleExpand: () => void;
  children: ReactNode;
}) {
  const width = viewports.find((item) => item.id === viewport)?.maxWidth ?? "100%";

  return (
    <div
      className={cn(
        "mx-auto w-full transition-[max-width] duration-300 ease-standard",
        expanded && "h-full",
      )}
      style={{ maxWidth: width }}
    >
      <div
        data-preview-stage={stage}
        data-preview-viewport={viewport}
        className={cn(
          "relative overflow-hidden rounded-xl border border-line bg-background",
          expanded ? "h-full" : "h-[var(--preview-stage-h)]",
        )}
      >
        {(stage === "center" || stage === "scroll") && (
          <div
            aria-hidden="true"
            className="dot-grid pointer-events-none absolute inset-0 opacity-70 [mask-image:radial-gradient(ellipse_at_center,black_20%,transparent_82%)]"
            style={{ backgroundSize: "24px 24px" }}
          />
        )}

        <div
          className={cn(
            "relative z-0 isolate h-full w-full",
            stage === "center" &&
              "flex items-center justify-center px-5 pb-10 pt-12 sm:px-10 sm:pb-12 sm:pt-14 [:where(&)>*]:min-w-0 [:where(&)>*]:max-w-full",
            stage === "fill" && "[&>*]:h-full [&>*]:w-full",
            stage === "scroll" &&
              "scroll-area overflow-y-auto overscroll-contain px-5 pb-24 pt-12 sm:px-10 sm:pt-14 [&>*]:min-w-0",
          )}
        >
          {children}
        </div>

        {stage === "scroll" && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 bottom-0 z-[1] h-16 bg-gradient-to-t from-background via-background/80 to-transparent"
          />
        )}

        <div className="absolute right-2 top-2 z-raised flex items-center gap-0.5 rounded-lg border border-line bg-background/85 p-0.5 shadow-xs backdrop-blur-sm">
          <button
            type="button"
            onClick={onReset}
            aria-label="Reset preview"
            title="Reset preview"
            className={controlClass}
          >
            <RotateCcw className="size-3.5" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={onToggleExpand}
            aria-label={expanded ? "Collapse preview" : "Expand preview"}
            title={expanded ? "Collapse preview" : "Expand preview"}
            className={controlClass}
          >
            {expanded ? (
              <Minimize2 className="size-3.5" aria-hidden="true" />
            ) : (
              <Maximize2 className="size-3.5" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>
    </div>
  );
}

export function PreviewTabs({
  preview,
  code,
  label,
  className,
  stage = "center",
}: PreviewTabsProps) {
  const [tab, setTab] = useState<Tab>("preview");
  const [replayKey, setReplayKey] = useState(0);
  const [viewport, setViewport] = useState<Viewport>("desktop");
  const [expanded, setExpanded] = useState(false);
  const uid = useId();

  const hasCode = Boolean(code);
  const resolvedStage: PreviewStage =
    stage === "fill" || stage === "scroll" ? stage : "center";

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

  const resetPreview = () => setReplayKey((key) => key + 1);

  return (
    <div className={cn("my-10", className)}>
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        {hasCode ? (
          <div
            role="tablist"
            aria-label="Preview or code"
            className="inline-flex items-center gap-1 rounded-lg border border-line bg-soft/60 p-1"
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
        ) : (
          <span className="text-[13px] font-medium text-muted">
            {label ?? "Live preview"}
          </span>
        )}

        {(!hasCode || tab === "preview") && (
          <ViewportSwitcher
            viewport={viewport}
            onChange={setViewport}
            className="hidden sm:inline-flex"
          />
        )}
      </div>

      <div
        id={`${uid}-preview-panel`}
        role="tabpanel"
        aria-labelledby={hasCode ? `${uid}-preview-tab` : undefined}
        aria-label={!hasCode ? (label ?? "Live component preview") : undefined}
        hidden={hasCode && tab !== "preview"}
      >
        <StageFrame
          stage={resolvedStage}
          viewport={viewport}
          onReset={resetPreview}
          onToggleExpand={() => setExpanded(true)}
        >
          {!expanded ? (
            <Fragment key={replayKey}>{preview}</Fragment>
          ) : null}
        </StageFrame>
      </div>

      {hasCode && (
        <div
          id={`${uid}-code-panel`}
          role="tabpanel"
          aria-labelledby={`${uid}-code-tab`}
          hidden={tab !== "code"}
          className="scroll-area h-[var(--preview-stage-h)] overflow-y-auto overflow-x-hidden rounded-xl border border-line bg-surface"
        >
          <div className="[&_figure]:my-0 [&_figure]:overflow-visible [&_figure]:rounded-none [&_figure]:border-0 [&_figure]:bg-transparent [&_figure]:shadow-none [&_figure>div:first-child]:sticky [&_figure>div:first-child]:top-0 [&_figure>div:first-child]:z-raised">
            {code}
          </div>
        </div>
      )}

      <Dialog open={expanded} onOpenChange={setExpanded}>
        <DialogContent
          padding="sm"
          className="flex h-[min(92dvh,64rem)] w-[min(94vw,90rem)] max-w-none flex-col gap-0 overflow-hidden rounded-2xl p-0"
        >
          <DialogTitle className="sr-only">
            {label ?? "Component preview"}
          </DialogTitle>

          <div className="flex h-12 shrink-0 items-center justify-between gap-3 border-b border-line bg-soft/40 px-4 pr-14">
            <span className="truncate text-[13px] font-medium text-muted">
              {label ?? "Live preview"}
            </span>
            <ViewportSwitcher
              viewport={viewport}
              onChange={setViewport}
              className="hidden sm:inline-flex"
            />
          </div>

          <div className="min-h-0 flex-1 bg-soft/30 p-2 sm:p-3">
            <StageFrame
              stage={resolvedStage}
              viewport={viewport}
              expanded
              onReset={resetPreview}
              onToggleExpand={() => setExpanded(false)}
            >
              <Fragment key={replayKey}>{preview}</Fragment>
            </StageFrame>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}

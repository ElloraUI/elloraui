"use client";

import Link from "next/link";
import { useState } from "react";

import { ArrowLeft, Check, Code2, Copy, Eye, Monitor, Smartphone, Tablet } from "lucide-react";

import type { BlockEntry } from "@/config/blocks";

import { CodePane } from "../shared";
import { BlockPreview } from "./previews";

type Tab = "preview" | "code";
type Viewport = "desktop" | "tablet" | "mobile";

const viewports: Array<{
  id: Viewport;
  label: string;
  width: string;
  icon: typeof Monitor;
}> = [
  { id: "desktop", label: "Desktop", width: "max-w-full", icon: Monitor },
  { id: "tablet", label: "Tablet", width: "max-w-[768px]", icon: Tablet },
  { id: "mobile", label: "Mobile", width: "max-w-[390px]", icon: Smartphone },
];

interface BlockDetailProps {
  block: BlockEntry;
  code: string;
  closeHref: string;
}

export function BlockDetail({ block, code, closeHref }: BlockDetailProps) {
  const [tab, setTab] = useState<Tab>("preview");
  const [viewport, setViewport] = useState<Viewport>("desktop");
  const [copied, setCopied] = useState(false);

  async function copyInstall() {
    try {
      await navigator.clipboard.writeText(block.command);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  }

  function onTabKeyDown(event: React.KeyboardEvent<HTMLButtonElement>) {
    if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;

    event.preventDefault();
    const next: Tab = tab === "preview" ? "code" : "preview";

    setTab(next);
    document.getElementById(`block-tab-${block.slug}-${next}`)?.focus();
  }

  const activeViewport =
    viewports.find((item) => item.id === viewport) ?? viewports[0];

  return (
    <section
      id="block-detail"
      aria-labelledby="block-detail-heading"
      className="scroll-mt-24 border-t border-line py-12 lg:py-16"
    >
      <h2 id="block-detail-heading" className="sr-only">
        {block.name}
      </h2>

      <div className="overflow-hidden rounded-2xl border border-line bg-surface">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line px-4 py-3">
          <div className="flex flex-wrap items-center gap-3">
            <div
              role="tablist"
              aria-label="Block view"
              className="flex items-center gap-1 rounded-lg border border-line bg-soft p-0.5"
            >
              <button
                id={`block-tab-${block.slug}-preview`}
                type="button"
                role="tab"
                aria-selected={tab === "preview"}
                aria-controls={`block-panel-${block.slug}`}
                tabIndex={tab === "preview" ? 0 : -1}
                onClick={() => setTab("preview")}
                onKeyDown={onTabKeyDown}
                className={[
                  "inline-flex h-7 items-center gap-1.5 rounded-md px-2.5 text-xs font-medium transition-colors",
                  tab === "preview"
                    ? "bg-surface text-foreground shadow-xs"
                    : "text-muted hover:text-foreground",
                ].join(" ")}
              >
                <Eye aria-hidden="true" className="size-3.5" />
                Preview
              </button>
              <button
                id={`block-tab-${block.slug}-code`}
                type="button"
                role="tab"
                aria-selected={tab === "code"}
                aria-controls={`block-panel-${block.slug}`}
                tabIndex={tab === "code" ? 0 : -1}
                onClick={() => setTab("code")}
                onKeyDown={onTabKeyDown}
                className={[
                  "inline-flex h-7 items-center gap-1.5 rounded-md px-2.5 text-xs font-medium transition-colors",
                  tab === "code"
                    ? "bg-surface text-foreground shadow-xs"
                    : "text-muted hover:text-foreground",
                ].join(" ")}
              >
                <Code2 aria-hidden="true" className="size-3.5" />
                Code
              </button>
            </div>

            {tab === "preview" && (
              <div
                role="group"
                aria-label="Preview width"
                className="flex items-center gap-0.5 rounded-lg border border-line p-0.5"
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
                      onClick={() => setViewport(item.id)}
                      className={[
                        "inline-flex size-7 items-center justify-center rounded-md transition-colors",
                        active
                          ? "bg-soft text-foreground"
                          : "text-faint hover:text-foreground",
                      ].join(" ")}
                    >
                      <Icon aria-hidden="true" className="size-3.5" />
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          <Link
            href={closeHref}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-muted transition-colors hover:text-foreground"
          >
            <ArrowLeft aria-hidden="true" className="size-3.5" />
            All blocks
          </Link>
        </div>

        <div
          id={`block-panel-${block.slug}`}
          role="tabpanel"
          aria-labelledby={`block-tab-${block.slug}-${tab}`}
        >
          {tab === "preview" ? (
            <div className="bg-soft/40 p-3 sm:p-6">
              <div
                className={[
                  "mx-auto w-full overflow-hidden rounded-xl border border-line bg-background transition-[max-width] duration-300 ease-standard",
                  activeViewport.width,
                ].join(" ")}
              >
                <BlockPreview slug={block.slug} />
              </div>
            </div>
          ) : (
            <div className="bg-code text-code-foreground">
              <CodePane
                title={`blocks/${block.slug}.tsx`}
                code={code}
                bodyClassName="max-h-[70vh] overflow-y-auto"
              />
            </div>
          )}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-line px-4 py-3">
          <div className="min-w-0">
            <p className="text-[10px] font-medium uppercase tracking-[0.16em] text-faint">
              Install
            </p>
            <code className="mt-1 block truncate font-mono text-xs text-muted">
              {block.command}
            </code>
          </div>

          <button
            type="button"
            onClick={copyInstall}
            className="inline-flex h-8 items-center gap-1.5 rounded-md border border-line px-2.5 text-xs font-medium text-muted transition-colors hover:border-line-strong hover:text-foreground"
          >
            {copied ? (
              <>
                <Check aria-hidden="true" className="size-3.5" />
                Copied
              </>
            ) : (
              <>
                <Copy aria-hidden="true" className="size-3.5" />
                Copy command
              </>
            )}
          </button>
        </div>
      </div>
    </section>
  );
}

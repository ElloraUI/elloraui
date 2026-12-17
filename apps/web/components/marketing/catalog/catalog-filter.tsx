"use client";

import { useEffect, useId, useRef, useState, type ReactNode } from "react";

import { Search, X } from "lucide-react";

import { buttonVariants } from "@/components/ui/button";
import type { CatalogView } from "@/lib/catalog-view";
import { cn } from "@/lib/cn";

interface CatalogFilterProps {
  view: CatalogView;
  total: number;
  toolbar: ReactNode;
  children: ReactNode;
}

interface FilterState {
  view: CatalogView;
  query: string;
  visibleCount: number;
}

function applyCatalogFilter(root: HTMLElement | null, rawQuery: string): number {
  if (!root) return 0;

  const query = rawQuery.trim().toLowerCase();
  root.dataset.filtering = query ? "true" : "false";

  let visible = 0;

  root
    .querySelectorAll<HTMLElement>("[data-catalog-group]")
    .forEach((group) => {
      let groupVisible = 0;

      group
        .querySelectorAll<HTMLElement>("[data-catalog-item]")
        .forEach((item) => {
          const searchText = (
            item.dataset.search ??
            item.textContent ??
            ""
          ).toLowerCase();
          const matches = query !== "" && searchText.includes(query);

          let hidden = false;

          if (query) {
            hidden = !matches;
          } else if (item.hasAttribute("data-catalog-overflow")) {
            const category = item.closest<HTMLElement>(
              "[data-catalog-category]",
            );
            hidden = category?.dataset.expanded !== "true";
          }

          item.hidden = hidden;
          if (!hidden) groupVisible += 1;
        });

      group.hidden = query !== "" && groupVisible === 0;

      const viewAll = group.querySelector<HTMLElement>(
        "[data-catalog-viewall]",
      );
      if (viewAll) viewAll.hidden = query !== "";

      if (!group.hidden) visible += groupVisible;
    });

  return visible;
}

export function CatalogFilter({
  view,
  total,
  toolbar,
  children,
}: CatalogFilterProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const inputId = useId();
  const isCatalogView = view !== "previews";
  const [filterState, setFilterState] = useState<FilterState>({
    view,
    query: "",
    visibleCount: total,
  });

  if (filterState.view !== view) {
    setFilterState({ view, query: "", visibleCount: total });
  }

  const activeState: FilterState =
    filterState.view === view
      ? filterState
      : { view, query: "", visibleCount: total };
  const { query, visibleCount } = activeState;

  const trimmedQuery = query.trim();
  const isEmpty = trimmedQuery.length > 0 && visibleCount === 0;

  function updateQuery(next: string) {
    const count = applyCatalogFilter(rootRef.current, next);
    setFilterState({ view, query: next, visibleCount: count });
  }

  function clearFilter() {
    updateQuery("");
    inputRef.current?.focus();
  }

  useEffect(() => {
    if (rootRef.current) rootRef.current.dataset.filtering = "false";
  }, [view]);

  useEffect(() => {
    if (!isCatalogView) return;

    function handleKeyDown(event: KeyboardEvent) {
      if (
        event.key !== "/" ||
        event.defaultPrevented ||
        event.metaKey ||
        event.ctrlKey ||
        event.altKey
      ) {
        return;
      }

      const active = document.activeElement;
      if (active instanceof HTMLElement) {
        const tag = active.tagName;
        if (
          tag === "INPUT" ||
          tag === "TEXTAREA" ||
          tag === "SELECT" ||
          active.isContentEditable
        ) {
          return;
        }
      }

      if (document.querySelector("dialog[open]")) return;

      const input = inputRef.current;
      if (!input) return;

      event.preventDefault();
      input.focus();
      input.select();
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isCatalogView]);

  return (
    <div ref={rootRef} data-catalog-root={isCatalogView ? "true" : undefined}>
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="min-w-0">{toolbar}</div>

        {isCatalogView && (
          <div className="relative w-full sm:w-72">
            <label htmlFor={inputId} className="sr-only">
              Filter components
            </label>

            <Search
              aria-hidden="true"
              className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-faint"
            />

            <input
              ref={inputRef}
              id={inputId}
              type="text"
              value={query}
              onChange={(event) => updateQuery(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === "Escape" && query) {
                  event.preventDefault();
                  updateQuery("");
                }
              }}
              placeholder="Filter components"
              autoComplete="off"
              spellCheck={false}
              className="catalog-field h-11 w-full border border-line bg-surface pl-9 pr-11 text-sm text-foreground placeholder:text-muted hover:border-line-strong focus:border-foreground"
            />

            {query ? (
              <button
                type="button"
                onClick={clearFilter}
                aria-label="Clear filter"
                className="catalog-pressable catalog-icon-control absolute inset-y-0 right-0 flex w-11 items-center justify-center text-muted hover:bg-soft hover:text-foreground active:bg-soft-strong"
              >
                <X aria-hidden="true" className="size-3.5" />
              </button>
            ) : (
              <kbd
                aria-hidden="true"
                className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 border border-line px-1.5 py-0.5 font-mono text-[11px] leading-none text-muted"
              >
                /
              </kbd>
            )}
          </div>
        )}
      </div>

      {isCatalogView && (
        <p aria-live="polite" className="sr-only">
          {trimmedQuery
            ? `${visibleCount} of ${total} components shown`
            : ""}
        </p>
      )}

      <div className="mt-6">
        {isCatalogView && isEmpty && (
          <div
            role="status"
            className="border border-line bg-surface p-8 text-center"
          >
            <p className="text-sm font-medium text-foreground">
              No components match &ldquo;{trimmedQuery}&rdquo;
            </p>

            <p className="mx-auto mt-2 max-w-sm text-sm leading-6 text-muted">
              Try a different component name or description, or clear the
              filter to see every component again.
            </p>

            <button
              type="button"
              onClick={clearFilter}
              className={cn(
                buttonVariants({ variant: "secondary", size: "sm" }),
                "catalog-pressable mt-5 min-h-11 active:bg-soft",
              )}
            >
              Clear filter
            </button>
          </div>
        )}

        {children}
      </div>
    </div>
  );
}

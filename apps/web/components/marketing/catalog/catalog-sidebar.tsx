"use client";

import { ChevronRight } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useId, useState } from "react";

import type { ComponentGroup } from "@/lib/catalog";
import { isNew } from "@/lib/catalog";
import { cn } from "@/lib/cn";

import { CategoryIcon } from "./category-icon";

const STORAGE_KEY = "ellora:components-sidebar:v1";

interface CatalogSidebarProps {
  groups: ComponentGroup[];
  total: number;
  variant?: "desktop" | "drawer";
  onNavigate?: () => void;
}

function categorySlug(category: string): string {
  return category.toLowerCase().replace(/\s+/g, "-");
}

function readCollapsedGroups(): Record<string, boolean> {
  try {
    const stored = window.localStorage.getItem(STORAGE_KEY);
    if (!stored) return {};

    const parsed = JSON.parse(stored) as unknown;
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
      return {};
    }

    const collapsed: Record<string, boolean> = {};
    for (const [key, value] of Object.entries(parsed)) {
      if (value === true) collapsed[key] = true;
    }
    return collapsed;
  } catch {
    return {};
  }
}

function persistCollapsedGroups(collapsed: Record<string, boolean>) {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(collapsed));
  } catch {
    // Storage can be unavailable in private modes. The sidebar still works.
  }
}

export function CatalogSidebar({
  groups,
  total,
  variant = "desktop",
  onNavigate,
}: CatalogSidebarProps) {
  const pathname = usePathname();
  const baseId = useId();
  const [collapsed, setCollapsed] = useState<Record<string, boolean>>({});

  const rowHeight = variant === "drawer" ? "h-11" : "h-8";

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setCollapsed(readCollapsedGroups());
  }, []);

  function toggleGroup(category: string) {
    setCollapsed((current) => {
      const next = { ...current, [category]: !current[category] };
      persistCollapsedGroups(next);
      return next;
    });
  }

  return (
    <nav aria-label="Component categories">
      <Link
        href="/components"
        onClick={onNavigate}
        aria-current={pathname === "/components" ? "page" : undefined}
        className={cn(
          "flex items-center justify-between gap-2 rounded-md px-2 text-[13px] font-medium transition-colors",
          rowHeight,
          pathname === "/components"
            ? "bg-soft text-foreground"
            : "text-muted hover:bg-soft/60 hover:text-foreground",
        )}
      >
        <span>All components</span>
        <span className="font-mono text-[10px] tabular-nums text-muted">
          {total}
        </span>
      </Link>

      <div className="mt-4 space-y-1">
        {groups.map((group) => {
          const isCollapsed = collapsed[group.category] === true;
          const panelId = `${baseId}-${categorySlug(group.category)}`;

          return (
            <div key={group.category}>
              <button
                type="button"
                onClick={() => toggleGroup(group.category)}
                aria-expanded={!isCollapsed}
                aria-controls={panelId}
                className={cn(
                  "group flex w-full items-center gap-2 rounded-md px-2 text-left text-[13px] font-medium text-foreground transition-colors hover:bg-soft/60",
                  rowHeight,
                )}
              >
                <CategoryIcon
                  category={group.category}
                  className="text-faint transition-colors group-hover:text-foreground"
                />

                <span className="min-w-0 flex-1 truncate">
                  {group.category}
                </span>

                <span className="font-mono text-[10px] tabular-nums text-muted">
                  {group.items.length}
                </span>

                <ChevronRight
                  aria-hidden="true"
                  className={cn(
                    "size-3.5 text-faint transition-transform duration-150",
                    !isCollapsed && "rotate-90",
                  )}
                />
              </button>

              <div
                id={panelId}
                hidden={isCollapsed}
                className="ms-4 border-s border-line ps-2"
              >
                {group.items.map((component) => {
                  const active = pathname === component.href;

                  return (
                    <Link
                      key={component.slug}
                      href={component.href}
                      onClick={onNavigate}
                      aria-current={active ? "page" : undefined}
                      className={cn(
                        "flex items-center justify-between gap-2 rounded-md px-2 text-[13px] transition-colors",
                        rowHeight,
                        active
                          ? "bg-soft font-medium text-foreground"
                          : "text-muted hover:bg-soft/60 hover:text-foreground",
                      )}
                    >
                      <span className="truncate">{component.name}</span>

                      {isNew(component) && (
                        <span className="shrink-0 rounded-full border border-line bg-surface px-1.5 py-px text-[10px] font-medium text-foreground">
                          New
                        </span>
                      )}
                    </Link>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>
    </nav>
  );
}

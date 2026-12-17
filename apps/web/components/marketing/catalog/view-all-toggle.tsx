"use client";

import { useRef, useState } from "react";

import { ChevronDown } from "lucide-react";

import { cn } from "@/lib/cn";

interface CatalogViewAllProps {
  total: number;
  listId: string;
}

export function CatalogViewAll({ total, listId }: CatalogViewAllProps) {
  const buttonRef = useRef<HTMLButtonElement>(null);
  const [expanded, setExpanded] = useState(false);

  function toggle() {
    const next = !expanded;
    setExpanded(next);

    const section = buttonRef.current?.closest<HTMLElement>(
      "[data-catalog-category]",
    );
    if (!section) return;

    section.dataset.expanded = next ? "true" : "false";

    const list = section.querySelector<HTMLElement>("[data-catalog-list]");
    const root = section.closest<HTMLElement>("[data-catalog-root]");

    if (!root || root.dataset.filtering !== "true") {
      section
        .querySelectorAll<HTMLElement>("[data-catalog-overflow]")
        .forEach((item) => {
          item.hidden = !next;
        });
    }

    if (list) {
      if (next) {
        const firstOverflow = section.querySelector<HTMLElement>(
          "[data-catalog-overflow]",
        );
        list.scrollTop = firstOverflow
          ? Math.max(0, firstOverflow.offsetTop - list.offsetTop)
          : list.scrollHeight;
      } else {
        list.scrollTop = 0;
      }
    }
  }

  return (
    <button
      ref={buttonRef}
      type="button"
      data-catalog-viewall
      aria-expanded={expanded}
      aria-controls={listId}
      onClick={toggle}
      className="catalog-pressable mt-auto flex h-11 w-full shrink-0 items-center justify-center gap-1.5 border-t border-line px-5 text-sm font-medium text-muted hover:bg-soft/50 hover:text-foreground active:bg-soft-strong"
    >
      <span>{expanded ? "Show fewer" : `View all ${total}`}</span>
      <ChevronDown
        aria-hidden="true"
        className={cn(
          "size-4 transition-transform duration-fast ease-out motion-reduce:transition-none",
          expanded && "rotate-180",
        )}
      />
    </button>
  );
}

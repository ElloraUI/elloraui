"use client";

import { useRouter } from "next/navigation";

import { ArrowDownAZ, Eye, LayoutGrid } from "lucide-react";
import { useEffect, useRef } from "react";

import type { CatalogView } from "@/lib/catalog-view";

const options: {
  value: CatalogView;
  label: string;
  icon: typeof LayoutGrid;
}[] = [
  { value: "catalog", label: "Catalog", icon: LayoutGrid },
  { value: "index", label: "A to Z", icon: ArrowDownAZ },
  { value: "previews", label: "Previews", icon: Eye },
];

interface CatalogViewSwitcherProps {
  view: CatalogView;
}

export function CatalogViewSwitcher({ view }: CatalogViewSwitcherProps) {
  const router = useRouter();
  const fieldsetRef = useRef<HTMLFieldSetElement>(null);

  useEffect(() => {
    const group = fieldsetRef.current;
    if (!group) return;

    group
      .querySelectorAll<HTMLInputElement>('input[type="radio"]')
      .forEach((input) => {
        input.checked = input.value === view;
      });
  }, [view]);

  function selectView(next: CatalogView) {
    router.push(`/components?view=${next}`);
  }

  return (
    <fieldset
      ref={fieldsetRef}
      data-catalog-switcher
      className="min-w-0 border-0 p-0"
    >
      <legend className="sr-only">Catalog view</legend>

      <div
        data-catalog-switcher-list
        className="relative inline-grid max-w-full grid-cols-3 border border-line bg-surface p-1 sm:h-11"
      >
        <span
          aria-hidden="true"
          data-catalog-switcher-indicator
          className="pointer-events-none absolute bottom-1 left-1 top-1 z-0 w-[calc((100%-0.5rem)/3)] bg-soft"
        />

        {options.map((option) => {
          const Icon = option.icon;

          return (
            <label
              key={option.value}
              className="relative z-10 flex cursor-pointer"
            >
              <input
                type="radio"
                name="catalog-view"
                value={option.value}
                defaultChecked={view === option.value}
                onChange={() => selectView(option.value)}
                className="peer sr-only"
              />

              <span
                data-catalog-switcher-segment
                className="flex h-11 w-full items-center justify-center gap-1.5 whitespace-nowrap px-2.5 text-xs font-medium text-muted hover:text-foreground peer-checked:text-foreground peer-focus-visible:outline-2 peer-focus-visible:outline-solid peer-focus-visible:outline-offset-[-2px] peer-focus-visible:outline-foreground sm:h-full sm:px-3 sm:text-sm"
              >
                <Icon
                  aria-hidden="true"
                  strokeWidth={1.75}
                  className="size-3.5 shrink-0"
                />
                <span>{option.label}</span>
              </span>
            </label>
          );
        })}
      </div>
    </fieldset>
  );
}

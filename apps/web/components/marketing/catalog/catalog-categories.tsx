import Link from "next/link";

import { ArrowRight } from "lucide-react";

import {
  getCategoryAnchorId,
  isNew,
  type ComponentGroup,
} from "@/lib/catalog";

import { CategoryIcon } from "./category-icon";
import { CatalogViewAll } from "./view-all-toggle";

const VISIBLE_ITEMS = 5;

function countLabel(count: number) {
  return `${count} ${count === 1 ? "component" : "components"}`;
}

interface CatalogCategoriesProps {
  groups: ComponentGroup[];
}

export function CatalogCategories({ groups }: CatalogCategoriesProps) {
  return (
    <div
      data-catalog-cards
      className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3"
    >
      {groups.map((group) => {
        const anchorId = getCategoryAnchorId(group.category);
        const headingId = `${anchorId}-heading`;
        const listId = `${anchorId}-list`;
        const total = group.items.length;
        const hasNew = group.items.some((component) => isNew(component));
        const visibleItems = group.items.slice(0, VISIBLE_ITEMS);
        const overflowItems = group.items.slice(VISIBLE_ITEMS);

        return (
          <section
            key={group.category}
            id={anchorId}
            data-catalog-group
            data-catalog-category={anchorId}
            data-expanded="false"
            aria-labelledby={headingId}
            className="flex min-w-0 scroll-mt-24"
          >
            <div className="flex w-full flex-col overflow-hidden border border-line bg-surface">
              <div className="flex shrink-0 items-start justify-between gap-3 p-5">
                <div className="flex min-w-0 items-start gap-3">
                  <span className="flex size-8 shrink-0 items-center justify-center border border-line bg-soft text-muted">
                    <CategoryIcon category={group.category} />
                  </span>

                  <div className="min-w-0">
                    <h2
                      id={headingId}
                      className="truncate text-[15px] font-medium leading-5 text-foreground"
                    >
                      {group.category}
                    </h2>

                    <p className="mt-0.5 text-xs leading-4 text-muted">
                      {countLabel(total)}
                    </p>
                  </div>
                </div>

                {hasNew && (
                  <span className="shrink-0 border border-line px-2 py-0.5 text-[11px] font-medium leading-4 text-muted">
                    New
                  </span>
                )}
              </div>

              <ul
                id={listId}
                data-catalog-list
                className="scroll-area shrink-0 border-t border-line"
              >
                {[...visibleItems, ...overflowItems].map(
                  (component, index) => {
                    const isOverflow = index >= VISIBLE_ITEMS;

                    return (
                      <li
                        key={component.slug}
                        id={component.slug}
                        data-catalog-item
                        data-search={`${component.name} ${component.description}`.toLowerCase()}
                        data-catalog-overflow={
                          isOverflow ? "true" : undefined
                        }
                        hidden={isOverflow || undefined}
                        className="scroll-mt-24"
                      >
                        <Link
                          href={component.href}
                          className="catalog-row catalog-pressable flex h-[var(--catalog-row-height)] items-center gap-3 px-5 hover:bg-soft/50 active:bg-soft-strong"
                        >
                          <span className="min-w-0 flex-1">
                            <span className="block truncate text-sm font-medium leading-5 text-foreground">
                              {component.name}
                            </span>

                            <span
                              title={component.description}
                              className="mt-1 block truncate text-[13px] leading-5 text-muted"
                            >
                              {component.description}
                            </span>
                          </span>

                          <ArrowRight
                            aria-hidden="true"
                            className="catalog-row-arrow size-4 shrink-0 text-faint"
                          />
                        </Link>
                      </li>
                    );
                  },
                )}
              </ul>

              {overflowItems.length > 0 ? (
                <CatalogViewAll total={total} listId={listId} />
              ) : (
                <div
                  aria-hidden="true"
                  className="mt-auto h-11 shrink-0 border-t border-line"
                />
              )}
            </div>
          </section>
        );
      })}
    </div>
  );
}

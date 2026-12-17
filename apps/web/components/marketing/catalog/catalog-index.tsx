import Link from "next/link";

import { isNew, type AlphabeticalGroup } from "@/lib/catalog";

interface CatalogIndexProps {
  groups: AlphabeticalGroup[];
}

export function CatalogIndex({ groups }: CatalogIndexProps) {
  return (
    <div className="space-y-8">
      {groups.map((group) => {
        const headingId = `index-letter-${group.letter.toLowerCase()}`;

        return (
          <section
            key={group.letter}
            data-catalog-group
            aria-labelledby={headingId}
            className="min-w-0"
          >
            <h2
              id={headingId}
              className="sticky top-12 z-10 border-b border-line bg-background/95 py-2 text-xs font-medium uppercase tracking-[0.14em] text-muted backdrop-blur-sm"
            >
              {group.letter}
            </h2>

            <ul className="mt-2 grid grid-cols-1 gap-x-4 md:grid-cols-2 xl:grid-cols-3">
              {group.items.map((component) => (
                <li
                  key={component.slug}
                  id={component.slug}
                  data-catalog-item
                  data-search={`${component.name} ${component.description}`.toLowerCase()}
                  className="min-w-0 scroll-mt-24"
                >
                  <Link
                    href={component.href}
                    className="catalog-pressable flex min-h-12 items-center justify-between gap-3 border-b border-line/70 px-1 py-2 hover:bg-soft/50 active:bg-soft-strong"
                  >
                    <span className="flex min-w-0 items-center gap-2">
                      <span className="truncate text-sm font-medium text-foreground">
                        {component.name}
                      </span>

                      {isNew(component) && (
                        <>
                          <span
                            aria-hidden="true"
                            data-catalog-dot
                            className="size-1.5 shrink-0 bg-foreground"
                          />
                          <span className="sr-only">New</span>
                        </>
                      )}
                    </span>

                    <span className="shrink-0 text-[11px] leading-4 text-muted">
                      {component.category}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        );
      })}
    </div>
  );
}

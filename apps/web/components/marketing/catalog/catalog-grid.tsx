import type { ComponentGroup } from "@/lib/catalog";

import { ComponentCard } from "./component-card";
import { PreviewProvider } from "./preview-provider";

interface CatalogGridProps {
  groups: ComponentGroup[];
}

function categoryId(category: string): string {
  return `category-${category.toLowerCase().replace(/\s+/g, "-")}`;
}

export function CatalogGrid({ groups }: CatalogGridProps) {
  return (
    <PreviewProvider>
      <div className="space-y-12">
        {groups.map((group, groupIndex) => (
          <section
            key={group.category}
            aria-labelledby={categoryId(group.category)}
          >
            <div className="flex items-baseline justify-between gap-4 border-b border-line pb-3">
              <h2
                id={categoryId(group.category)}
                className="scroll-mt-24 text-sm font-medium text-foreground"
              >
                {group.category}
              </h2>

              <span className="font-mono text-[10px] tabular-nums text-muted">
                {group.items.length}
              </span>
            </div>

            <ul className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2 sm:gap-6 xl:grid-cols-3">
              {group.items.map((component, itemIndex) => (
                <li key={component.slug} className="min-w-0">
                  <ComponentCard
                    component={component}
                    priority={groupIndex === 0 && itemIndex < 3}
                  />
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </PreviewProvider>
  );
}

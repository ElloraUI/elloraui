import type { DocsNavigationGroup } from "@/config/docs";

import { SidebarItem } from "./sidebar-item";

interface SidebarGroupProps {
  group: DocsNavigationGroup;
}

export function SidebarGroup({
  group,
}: SidebarGroupProps) {
  return (
    <section className="space-y-3">
      <h2 className="px-3 text-xs font-semibold uppercase tracking-[0.18em] text-neutral-400">
        {group.title}
      </h2>

      <div className="space-y-1">
        {group.items.map((item) => (
          <SidebarItem
            key={item.href}
            item={item}
          />
        ))}
      </div>
    </section>
  );
}
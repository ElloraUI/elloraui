import { SidebarItem } from "./sidebar-item";

import type { SidebarGroup as SidebarGroupType } from "@/lib/sidebar";

interface SidebarGroupProps {
  group: SidebarGroupType;
}

export function SidebarGroup({
  group,
}: SidebarGroupProps) {
  return (
    <section className="space-y-3">
      <h3 className="text-xs font-semibold uppercase tracking-wide text-neutral-500">
        {group.title}
      </h3>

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
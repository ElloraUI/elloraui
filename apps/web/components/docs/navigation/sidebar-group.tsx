import { SidebarItem } from "./sidebar-item";

import type { SidebarGroup as SidebarGroupType } from "@/lib/sidebar";

interface SidebarGroupProps {
  group: SidebarGroupType;
  activePath: string;
}

export function SidebarGroup({
  group,
  activePath,
}: SidebarGroupProps) {
  return (
    <section className="space-y-3">
      <h3 className="px-3 text-[11px] font-medium uppercase tracking-[0.18em] text-faint">
        {group.title}
      </h3>

      <div className="space-y-0.5">
        {group.items.map((item) => (
          <SidebarItem
            key={item.href}
            item={item}
            active={activePath === item.href}
          />
        ))}
      </div>
    </section>
  );
}
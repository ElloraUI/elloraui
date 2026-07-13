import { SidebarItem } from "./sidebar-item";
import type { SidebarNode } from "@/lib/sidebar";

interface SidebarGroupProps {
  items: SidebarNode[];
}

export function SidebarGroup({
  items,
}: SidebarGroupProps) {
  return (
    <div className="space-y-5">
      {items.map((item) => (
        <div key={item.title}>
          {item.url ? (
            <SidebarItem item={item} />
          ) : (
            <>
              <h4 className="mb-2 text-xs font-semibold uppercase tracking-wide text-neutral-500">
                {item.title}
              </h4>

              {item.children && (
                <SidebarGroup items={item.children} />
              )}
            </>
          )}
        </div>
      ))}
    </div>
  );
}
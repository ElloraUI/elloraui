import { getSidebarTree } from "@/lib/sidebar";

import { SidebarGroup } from "../navigation";

export function DocsSidebar() {
  const groups = getSidebarTree();

  return (
    <nav className="space-y-8">
      {groups.map((group) => (
        <SidebarGroup
          key={group.title}
          group={group}
        />
      ))}
    </nav>
  );
}
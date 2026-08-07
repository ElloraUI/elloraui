import { getSidebarTree } from "@/lib/source";

import { SidebarGroup } from "../navigation";

export function DocsSidebar() {
  const tree = getSidebarTree();

  return (
    <nav className="space-y-8" aria-label="Documentation">
      {tree.map((group) => (
        <SidebarGroup key={group.title} group={group} />
      ))}
    </nav>
  );
}
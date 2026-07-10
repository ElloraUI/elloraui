import { docsNavigation } from "@/config/docs";

import { SidebarGroup } from "../navigation";

export function DocsSidebar() {
  return (
    <nav className="space-y-8">
      {docsNavigation.map((group) => (
        <SidebarGroup
          key={group.title}
          group={group}
        />
      ))}
    </nav>
  );
}
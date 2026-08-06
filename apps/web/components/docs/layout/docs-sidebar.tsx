"use client";

import { usePathname } from "next/navigation";

import { getSidebarTree } from "@/lib/source";

import { SidebarGroup } from "../navigation";

export function DocsSidebar() {
  const pathname = usePathname();

  return (
    <nav className="space-y-10">
      {getSidebarTree().map((group) => (
        <SidebarGroup
          key={group.title}
          group={group}
          activePath={pathname}
        />
      ))}
    </nav>
  );
}
import Link from "next/link";

import { cn } from "@/lib/cn";
import type { SidebarNode } from "@/lib/sidebar";

interface SidebarItemProps {
  item: SidebarNode;
}

export function SidebarItem({
  item,
}: SidebarItemProps) {
  return (
    <Link
      href={item.url ?? "#"}
      className={cn(
        "block rounded-md px-3 py-2",
        "text-sm text-neutral-600",
        "transition-colors",
        "hover:bg-neutral-100",
        "hover:text-black"
      )}
    >
      {item.title}
    </Link>
  );
}
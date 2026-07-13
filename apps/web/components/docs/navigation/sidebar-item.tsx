import Link from "next/link";

import { cn } from "@/lib/cn";
import type { SidebarItem as SidebarItemType } from "@/lib/sidebar";

interface SidebarItemProps {
  item: SidebarItemType;
  active?: boolean;
}

export function SidebarItem({
  item,
  active = false,
}: SidebarItemProps) {
  return (
    <Link
      href={item.href}
      className={cn(
        "block rounded-md px-3 py-2 text-sm font-medium transition-colors",
        active
          ? "bg-black text-white"
          : "text-neutral-600 hover:bg-neutral-100 hover:text-black"
      )}
    >
      {item.title}
    </Link>
  );
}
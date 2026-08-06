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
      aria-current={active ? "page" : undefined}
      className={cn(
        "block rounded-lg px-3 py-2 text-sm leading-5 transition-colors",
        active
          ? "bg-foreground font-medium text-background"
          : "text-muted hover:bg-soft hover:text-foreground"
      )}
    >
      {item.title}
    </Link>
  );
}
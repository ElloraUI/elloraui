import Link from "next/link";
import { usePathname } from "next/navigation";

import { cn } from "@/lib/cn";
import type { SidebarItem as SidebarItemType } from "@/lib/sidebar";

interface SidebarItemProps {
  item: SidebarItemType;
}

export function SidebarItem({
  item,
}: SidebarItemProps) {
  const pathname = usePathname();

  const active = pathname === item.href;

  return (
    <Link
      href={item.href}
      className={cn(
        "block rounded-md px-3 py-2 text-sm transition-colors",
        active
          ? "bg-black text-white"
          : "text-neutral-600 hover:bg-neutral-100 hover:text-black"
      )}
    >
      {item.title}
    </Link>
  );
}
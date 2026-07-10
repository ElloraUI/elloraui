"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

import { cn } from "@/lib/cn";

import type { DocsNavigationItem } from "@/config/docs";

interface SidebarItemProps {
  item: DocsNavigationItem;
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
        "block rounded-xl px-3 py-2 text-sm transition-all duration-200",
        active
          ? "bg-black text-white"
          : "text-neutral-600 hover:bg-neutral-100 hover:text-black"
      )}
    >
      {item.title}
    </Link>
  );
}
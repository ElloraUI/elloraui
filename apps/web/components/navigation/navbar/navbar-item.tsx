import Link from "next/link";
import { cn } from "@/lib/cn";

import type { NavbarItem as NavbarItemType } from "./navbar.types";

interface NavbarItemProps {
  item: NavbarItemType;
}

export function NavbarItem({ item }: NavbarItemProps) {
  if (item.external) {
    return (
      <a
        href={item.href}
        target="_blank"
        rel="noreferrer"
        className={cn(
          "text-sm",
          "font-medium",
          "text-neutral-600",
          "transition-colors",
          "hover:text-black"
        )}
      >
        {item.title}
      </a>
    );
  }

  return (
    <Link
      href={item.href}
      className={cn(
        "text-sm",
        "font-medium",
        "text-neutral-600",
        "transition-colors",
        "hover:text-black"
      )}
    >
      {item.title}
    </Link>
  );
}
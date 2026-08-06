import Link from "next/link";

import { cn } from "@/lib/cn";

import type { NavbarItem as NavbarItemType } from "./navbar.types";

interface NavbarItemProps {
  item: NavbarItemType;
}

export function NavbarItem({ item }: NavbarItemProps) {
  const className = cn(
    "group relative text-sm",
    "font-medium",
    "text-neutral-600",
    "transition-colors",
    "hover:text-black"
  );

  const underline = (
    <span className="absolute inset-x-0 -bottom-1.5 h-px origin-left scale-x-0 bg-black transition-transform duration-300 group-hover:scale-x-100" />
  );

  if (item.external) {
    return (
      <a
        href={item.href}
        target="_blank"
        rel="noreferrer"
        className={className}
      >
        {item.title}
        {underline}
      </a>
    );
  }

  return (
    <Link href={item.href} className={className}>
      {item.title}
      {underline}
    </Link>
  );
}
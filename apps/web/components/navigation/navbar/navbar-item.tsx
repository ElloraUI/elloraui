import Link from "next/link";

import type { NavbarItem as NavbarItemType } from "./navbar.types";

export function NavbarItem({ item }: { item: NavbarItemType }) {
  return (
    <Link
      href={item.href}
      className="group relative text-sm font-medium text-muted transition-colors hover:text-foreground"
    >
      {item.label}

      <span className="absolute inset-x-0 -bottom-1.5 h-px origin-left scale-x-0 bg-foreground transition-transform duration-200 group-hover:scale-x-100" />
    </Link>
  );
}
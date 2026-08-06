import Link from "next/link";

import type { NavbarItem as NavbarItemType } from "./navbar.types";

export function NavbarItem({ item }: { item: NavbarItemType }) {
  return (
    <Link
      href={item.href}
      className="group relative text-sm font-medium text-neutral-600 transition-colors hover:text-neutral-950"
    >
      {item.label}

      <span className="absolute inset-x-0 -bottom-1.5 h-px origin-left scale-x-0 bg-neutral-950 transition-transform duration-300 group-hover:scale-x-100" />
    </Link>
  );
}

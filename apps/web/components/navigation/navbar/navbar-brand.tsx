import Link from "next/link";

import { siteConfig } from "@/config/site";

export function NavbarBrand() {
  return (
    <Link
      href="/"
      className="flex items-center gap-3 transition-opacity hover:opacity-75"
    >
      <div className="flex h-8 w-8 items-center justify-center rounded-lg border border-black bg-black text-sm font-semibold text-white">
        E
      </div>

      <span className="text-lg font-semibold tracking-tight">
        {siteConfig.name}
      </span>
    </Link>
  );
}
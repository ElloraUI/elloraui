import Link from "next/link";

import { heroContent } from "./hero.constants";

export function HeroBadge() {
  return (
    <Link
      href={heroContent.badge.href}
      className="group inline-flex items-center gap-2.5 rounded-full border border-black/10 px-4 py-2 text-sm font-medium text-neutral-700 transition-colors hover:border-black hover:bg-black hover:text-white"
    >
      <span className="h-1.5 w-1.5 rounded-full bg-orange-500 transition-colors group-hover:bg-white" />
      {heroContent.badge.text}
    </Link>
  );
}
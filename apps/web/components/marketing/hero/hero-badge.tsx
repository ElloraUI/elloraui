// hero-badge.tsx

import Link from "next/link";

import { heroContent } from "./hero.constants";

export function HeroBadge() {
  return (
    <Link
      href={heroContent.badge.href}
      className="inline-flex items-center rounded-full border border-black/10 px-4 py-2 text-sm font-medium transition-colors hover:border-black hover:bg-black hover:text-white"
    >
      {heroContent.badge.text}
    </Link>
  );
}
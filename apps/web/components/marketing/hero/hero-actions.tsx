import Link from "next/link";

import { heroContent } from "./hero.constants";
import { cn } from "@/lib/cn";

export function HeroActions() {
  return (
    <div className="flex flex-wrap items-center gap-4">
      {heroContent.actions.map((action) => (
        <Link
          key={action.label}
          href={action.href}
          className={cn(
            "rounded-xl px-6 py-3 text-sm font-medium transition-all",
            action.variant === "primary"
              ? "bg-black text-white hover:opacity-90"
              : "border border-black/10 hover:border-black"
          )}
        >
          {action.label}
        </Link>
      ))}
    </div>
  );
}
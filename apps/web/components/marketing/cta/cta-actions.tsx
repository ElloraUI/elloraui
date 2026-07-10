import Link from "next/link";
import { ArrowRight } from "lucide-react";

import { cn } from "@/lib/cn";

import { ctaActions } from "./cta.constants";

export function CTAActions() {
  return (
    <div className="mt-10 flex flex-col items-center justify-center gap-4 sm:flex-row">
      {ctaActions.map((action) => (
        <Link
          key={action.label}
          href={action.href}
          className={cn(
            "inline-flex items-center gap-2 rounded-xl px-6 py-3 text-sm font-medium transition-all duration-300",
            action.variant === "primary"
              ? "bg-black text-white hover:opacity-90"
              : "border border-neutral-300 bg-white text-black hover:border-black"
          )}
        >
          {action.label}

          <ArrowRight className="h-4 w-4" />
        </Link>
      ))}
    </div>
  );
}
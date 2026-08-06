import { ArrowRight } from "lucide-react";
import Link from "next/link";

import { Container } from "@/components/layout";

export function Announcement() {
  return (
    <div className="relative border-b border-white/10 bg-neutral-950">
      <Container size="xl">
        <div className="flex h-9 items-center justify-center gap-3 text-[13px] text-neutral-300 sm:justify-center">
          <span className="relative flex h-2 w-2">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-60" />
            <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-400" />
          </span>

          <span className="hidden sm:inline">
            Early launch — everything is free while ElloraUI is in early access.
          </span>
          <span className="sm:hidden">Early launch — everything free.</span>

          <Link
            href="/docs/getting-started/introduction"
            className="group inline-flex items-center gap-1 text-white transition-colors hover:text-orange-300"
          >
            Explore components
            <ArrowRight className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-0.5" />
          </Link>
        </div>
      </Container>
    </div>
  );
}
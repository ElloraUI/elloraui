import { ArrowRight } from "lucide-react";
import Link from "next/link";

import { Container } from "@/components/layout";

export function Announcement() {
  return (
    <div className="border-b border-line bg-foreground text-background">
      <Container size="xl">
        <div className="flex h-9 items-center justify-center gap-3 text-[13px]">
          <span className="relative flex h-1.5 w-1.5">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-success opacity-60" />
            <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-success" />
          </span>

          <span className="text-background/70">
            Early access — everything is free.
          </span>

          <Link
            href="/docs/getting-started/introduction"
            className="group inline-flex items-center gap-1 font-medium text-background transition-opacity hover:opacity-70"
          >
            Explore components
            <ArrowRight className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-0.5" />
          </Link>
        </div>
      </Container>
    </div>
  );
}
import Link from "next/link";
import { ArrowRight } from "lucide-react";

import { EdgeCard } from "./cards/edge-card";
import { FlowCard } from "./cards/flow-card";
import { PreviewCard } from "./cards/preview-card";
import { QuoteCard } from "./cards/quote-card";
import { SignupCard } from "./cards/signup-card";
import { SystemCard } from "./cards/system-card";

export function Showcase() {
  return (
    <section
      aria-labelledby="showcase-heading"
      className="relative border-t border-line bg-background py-20 sm:py-28"
    >
      {/* Full-bleed: no max-width container, only slim viewport gutters. */}
      <div className="w-full px-3 sm:px-5 lg:px-8 2xl:px-12">
        <div className="grid gap-4 md:grid-cols-2 lg:auto-rows-[minmax(16rem,auto)] lg:grid-cols-3">
          {/* Intro */}
          <div className="flex flex-col justify-center px-3 py-4 md:col-span-2 lg:col-span-1 lg:px-6 lg:pr-10">
            <h2
              id="showcase-heading"
              className="text-[clamp(1.75rem,3vw,2.5rem)] font-semibold leading-[1.1] tracking-[-0.035em] text-foreground"
            >
              Copy it, paste it,
              <span className="block text-muted">
                or hand it to your agent.
              </span>
            </h2>

            <p className="mt-5 max-w-md text-base leading-7 text-muted">
              Every component is a single file. Add it with the CLI, drop it
              into your project, and edit it like code you wrote yourself.
            </p>

            <Link
              href="/components"
              className="group mt-6 inline-flex w-fit items-center gap-1.5 text-sm font-medium text-foreground"
            >
              Browse the registry
              <ArrowRight
                className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5"
                aria-hidden="true"
              />
            </Link>
          </div>

          <PreviewCard />
          <EdgeCard />
          <SignupCard />
          <QuoteCard />
          <FlowCard />
          <SystemCard />
        </div>
      </div>
    </section>
  );
}
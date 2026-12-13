import { Quote } from "lucide-react";

import { ShowcaseCard } from "../showcase-card";

// TODO: replace this placeholder with a real testimonial before launch.
export function QuoteCard() {
  return (
    <ShowcaseCard className="min-h-[20rem]" delay={0.1}>
      <figure className="flex h-full flex-col p-6 sm:p-7">
        <Quote className="h-5 w-5 text-faint" aria-hidden="true" />

        <blockquote className="mt-6 text-lg font-medium leading-snug tracking-[-0.02em]">
          Every component reads like something we would have written
          ourselves, only we did not have to.
        </blockquote>

        <figcaption className="mt-auto flex items-center gap-3 pt-6">
          <span
            aria-hidden="true"
            className="flex h-9 w-9 items-center justify-center rounded-full bg-soft text-xs font-medium text-foreground"
          >
            PN
          </span>
          <span className="text-sm">
            <span className="block font-medium">Placeholder Name</span>
            <span className="block text-muted">Engineering lead, Acme</span>
          </span>
        </figcaption>
      </figure>
    </ShowcaseCard>
  );
}
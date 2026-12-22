import type { ReactNode } from "react";

import { Container } from "@/components/layout";
import { cn } from "@/lib/cn";

interface ResourcesHeroProps {
  breadcrumb?: ReactNode;
  eyebrow: string;
  title: ReactNode;
  description: ReactNode;
  meta?: ReactNode;
  size?: "hero" | "xl" | "lg";
}

const titleSizes = {
  hero: "max-w-3xl text-display-hero tracking-[-0.05em]",
  xl: "max-w-4xl text-display-xl tracking-[-0.045em]",
  lg: "max-w-3xl text-display-lg tracking-[-0.04em]",
} as const;

const sectionPadding = {
  hero: "py-16 lg:py-24",
  xl: "py-16 lg:py-24",
  lg: "py-14 lg:py-20",
} as const;

export function ResourcesHero({
  breadcrumb,
  eyebrow,
  title,
  description,
  meta,
  size = "lg",
}: ResourcesHeroProps) {
  return (
    <section className="border-b border-line">
      <Container size="xl">
        <div className={sectionPadding[size]}>
          {breadcrumb && <div className="mb-8">{breadcrumb}</div>}

          <p className="flex items-center gap-2.5 text-xs font-medium uppercase tracking-[0.18em] text-faint">
            <span className="h-px w-8 bg-line-strong" aria-hidden="true" />
            {eyebrow}
          </p>

          <h1
            className={cn(
              "mt-6 text-balance font-medium text-foreground",
              titleSizes[size]
            )}
          >
            {title}
          </h1>

          <p className="mt-6 max-w-2xl text-lg leading-[1.75] text-muted">
            {description}
          </p>

          {meta && (
            <div className="mt-8 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-muted">
              {meta}
            </div>
          )}
        </div>
      </Container>
    </section>
  );
}

import { Container } from "@/components/layout";

import { Badge } from "@/components/ui/badge";

interface CatalogHeaderProps {
  total: number;
  free: number;
}

export function CatalogHeader({ total, free }: CatalogHeaderProps) {
  return (
    <section className="relative overflow-hidden border-b border-line">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 [mask-image:radial-gradient(ellipse_60%_60%_at_50%_-20%,black,transparent)]"
        style={{
          backgroundImage:
            "radial-gradient(circle, var(--color-line) 1px, transparent 1px)",
          backgroundSize: "28px 28px",
        }}
      />

      <Container size="xl">
        <div className="relative py-20 lg:py-28">
          <p className="flex items-center gap-2.5 text-xs font-medium uppercase tracking-[0.18em] text-faint">
            <span className="h-px w-8 bg-line-strong" />
            The catalog
          </p>

          <h1 className="mt-6 max-w-2xl text-balance text-display-hero font-medium tracking-[-0.04em] text-foreground">
            Components, simply{" "}
            <span className="italic">yours.</span>
          </h1>

          <p className="mt-6 max-w-xl text-lg leading-[1.75] text-muted">
            Fourteen production-ready primitives — typed, accessible and free.
            Every one lands in your codebase as code you own.
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-3">
            <Badge variant="outline">
              {total} components
            </Badge>
            <Badge variant="outline">
              {free} free
            </Badge>
            <Badge variant="outline">0 pro</Badge>
          </div>
        </div>
      </Container>
    </section>
  );
}
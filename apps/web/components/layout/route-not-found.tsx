import Link from "next/link";

import { Logo } from "@/components/brand";
import { Button } from "@/components/ui/button";

export function RouteNotFound() {
  return (
    <main className="flex min-h-dvh flex-col items-center justify-center px-6 py-24 text-center">
      <Link
        href="/"
        aria-label="ElloraUI home"
        className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-sm"
      >
        <Logo variant="mark" size="lg" />
      </Link>

      <p className="mt-8 font-mono text-xs tracking-[0.22em] text-muted">
        404
      </p>

      <h1 className="mt-3 text-balance text-3xl font-semibold tracking-[-0.04em] text-foreground sm:text-4xl">
        This page doesn’t exist.
      </h1>

      <p className="mt-4 max-w-sm text-pretty text-sm leading-7 text-muted">
        The link may be outdated, or the page moved. Browse the component
        catalog or head back home.
      </p>

      <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
        <Button href="/components" size="md" className="h-11">
          Browse components
        </Button>

        <Button
          href="/"
          variant="secondary"
          size="md"
          className="h-11"
        >
          Back to home
        </Button>
      </div>
    </main>
  );
}

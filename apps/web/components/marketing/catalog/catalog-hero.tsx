import Link from "next/link";

import { ArrowRight, ArrowUpRight, Terminal } from "lucide-react";

import { buttonVariants } from "@/components/ui/button";
import type { ComponentEntry } from "@/config/registry";
import { cn } from "@/lib/cn";

const CLI_DOCS_HREF = "/docs/getting-started/cli";
const REQUEST_COMPONENT_HREF =
  "https://github.com/elloraui/elloraui/issues/new";

interface CatalogHeroProps {
  total: number;
  newCount: number;
  latestRelease: string;
  starter: ComponentEntry;
}

export function CatalogHero({
  total,
  newCount,
  latestRelease,
  starter,
}: CatalogHeroProps) {
  return (
    <header className="grid gap-6 border-b border-line pb-8 pt-10 lg:grid-cols-[minmax(0,1fr)_300px] lg:items-stretch lg:gap-12 lg:pb-10 lg:pt-12">
      <div className="flex min-w-0 flex-col justify-center">
        <p className="text-xs font-medium uppercase tracking-[0.16em] text-muted">
          Component catalog
        </p>

        <h1 className="mt-3 max-w-[20ch] text-balance text-3xl font-medium leading-[1.1] tracking-[-0.03em] text-foreground sm:text-4xl">
          Browse the ElloraUI component library
        </h1>

        <p className="mt-4 max-w-[58ch] text-[15px] leading-6 text-muted">
          Typed React components with keyboard behavior, visible focus and
          documentation for every state.
        </p>

        <div className="mt-6 flex flex-wrap items-center gap-2">
          <Link
            href={starter.href}
            className={cn(
              buttonVariants({ variant: "primary", size: "md" }),
              "catalog-pressable min-h-11 active:bg-foreground/85",
            )}
          >
            <span>Start with {starter.name}</span>
            <ArrowRight aria-hidden="true" className="size-4" />
          </Link>

          <Link
            href={CLI_DOCS_HREF}
            className={cn(
              buttonVariants({ variant: "secondary", size: "md" }),
              "catalog-pressable min-h-11 active:bg-soft",
            )}
          >
            <Terminal aria-hidden="true" className="size-4" />
            <span>CLI install</span>
          </Link>

          <a
            href={REQUEST_COMPONENT_HREF}
            target="_blank"
            rel="noopener noreferrer"
            className={cn(
              buttonVariants({ variant: "outline", size: "md" }),
              "catalog-pressable min-h-11 active:bg-soft",
            )}
          >
            <span>Request a component</span>
            <ArrowUpRight aria-hidden="true" className="size-4" />
          </a>
        </div>
      </div>

      <section
        aria-label="Catalog overview"
        className="flex h-full flex-col justify-center gap-5 border border-line bg-surface p-5 lg:w-[300px]"
      >
        <dl className="grid grid-cols-1 gap-4">
          <div>
            <dt className="text-xs text-muted">Components</dt>
            <dd className="mt-1 font-mono text-2xl font-medium tabular-nums text-foreground">
              {total}
            </dd>
          </div>

          <div>
            <dt className="text-xs text-muted">New in {latestRelease}</dt>
            <dd className="mt-1 font-mono text-2xl font-medium tabular-nums text-foreground">
              {newCount}
            </dd>
          </div>
        </dl>

        <p className="border-t border-line pt-4 text-xs leading-5 text-muted">
          Live demos, usage snippets and props on every page
        </p>
      </section>
    </header>
  );
}

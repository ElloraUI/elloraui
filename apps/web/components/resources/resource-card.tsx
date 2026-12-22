import Link from "next/link";

import { ArrowLeft, ArrowRight, ArrowUpRight, Clock } from "lucide-react";

import type {
  ResourceCategoryConfig,
  ResourceProductLink,
} from "@/config/resources";
import { cn } from "@/lib/cn";
import {
  formatResourceDate,
  type ResourceSummary,
} from "@/lib/resources";

import { resourceCategoryIcons } from "./resource-icons";

/* -------------------------------------------------------------------------- */
/* Hub category card                                                          */
/* -------------------------------------------------------------------------- */

interface ResourceCategoryCardProps {
  category: ResourceCategoryConfig;
  items: ResourceSummary[];
  totalMinutes: number;
}

export function ResourceCategoryCard({
  category,
  items,
  totalMinutes,
}: ResourceCategoryCardProps) {
  const Icon = resourceCategoryIcons[category.id];

  return (
    <article className="group flex h-full flex-col rounded-2xl border border-line bg-surface transition-[border-color,transform] duration-base ease-out hover:border-line-strong motion-safe:hover:-translate-y-0.5 motion-reduce:transition-none">
      <Link
        href={category.href}
        className="flex flex-1 flex-col rounded-2xl p-6 focus-visible:outline-offset-[-2px]"
      >
        <span className="flex items-center justify-between gap-4">
          <span className="inline-flex size-10 items-center justify-center rounded-xl border border-line bg-soft text-foreground">
            <Icon className="size-[18px]" aria-hidden="true" />
          </span>
          <span className="font-mono text-[11px] tracking-[0.08em] text-faint">
            {category.index}
          </span>
        </span>

        <h3 className="mt-6 text-[22px] font-medium leading-tight tracking-[-0.025em] text-foreground">
          {category.title}
        </h3>

        <span className="mt-2 block text-sm leading-6 text-muted">
          {category.summary}
        </span>

        <span className="mt-4 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-faint">
          <span>
            {items.length} {items.length === 1 ? "article" : "articles"}
          </span>
          <span
            aria-hidden="true"
            className="size-1 rounded-full bg-line-strong"
          />
          <span>{totalMinutes} min total</span>
        </span>

        <span className="mt-auto inline-flex items-center gap-1.5 pt-6 text-sm font-medium text-foreground">
          Browse {category.title.toLowerCase()}
          <ArrowRight
            aria-hidden="true"
            className="size-4 transition-transform duration-base ease-out motion-reduce:transition-none motion-safe:group-hover:translate-x-0.5"
          />
        </span>
      </Link>

      {items.length > 0 && (
        <div className="border-t border-line px-6 py-4">
          <p className="text-[11px] font-medium uppercase tracking-[0.14em] text-faint">
            In this collection
          </p>

          <ul className="mt-2 space-y-0.5">
            {items.map((item) => (
              <li key={item.id}>
                <Link
                  href={item.url}
                  className="group/item -mx-2 flex min-h-11 items-center justify-between gap-3 rounded-lg px-2 py-2 text-[13px] leading-5 text-muted transition-colors duration-fast ease-out hover:bg-soft hover:text-foreground focus-visible:outline-offset-[-2px]"
                >
                  <span className="min-w-0">{item.title}</span>
                  <ArrowUpRight
                    aria-hidden="true"
                    className="size-3.5 shrink-0 text-faint transition-transform duration-fast ease-out group-hover/item:text-foreground motion-reduce:transition-none motion-safe:group-hover/item:translate-x-0.5"
                  />
                </Link>
              </li>
            ))}
          </ul>
        </div>
      )}
    </article>
  );
}

/* -------------------------------------------------------------------------- */
/* Article list                                                               */
/* -------------------------------------------------------------------------- */

export function ResourceArticleRow({
  item,
  index,
}: {
  item: ResourceSummary;
  index: number;
}) {
  return (
    <li className="group">
      <Link
        href={item.url}
        className="grid grid-cols-[minmax(0,1fr)_auto] items-start gap-4 px-2 py-6 transition-colors duration-fast ease-out hover:bg-soft/50 focus-visible:outline-offset-[-2px] sm:grid-cols-[auto_minmax(0,1fr)_auto] sm:gap-6 sm:px-5"
      >
        <span
          aria-hidden="true"
          className="hidden pt-1 font-mono text-[11px] text-faint sm:block"
        >
          {String(index + 1).padStart(2, "0")}
        </span>

        <span className="min-w-0">
          <h3 className="text-lg font-medium leading-snug tracking-[-0.02em] text-foreground sm:text-xl">
            {item.title}
          </h3>

          <span className="mt-2 block max-w-2xl text-sm leading-6 text-muted">
            {item.description}
          </span>

          <span className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-faint">
            <span className="inline-flex items-center gap-1.5">
              <Clock className="size-3.5" aria-hidden="true" />
              {item.readingTime} min read
            </span>

            {item.updated && (
              <>
                <span
                  aria-hidden="true"
                  className="size-1 rounded-full bg-line-strong"
                />
                <span>
                  Updated{" "}
                  <time dateTime={item.updated}>
                    {formatResourceDate(item.updated)}
                  </time>
                </span>
              </>
            )}
          </span>
        </span>

        <span
          aria-hidden="true"
          className="mt-0.5 inline-flex size-9 items-center justify-center rounded-full border border-line bg-surface text-muted transition-[transform,color,border-color] duration-base ease-out group-hover:border-line-strong group-hover:text-foreground motion-safe:group-hover:translate-x-0.5 motion-reduce:transition-none"
        >
          <ArrowUpRight className="size-4" />
        </span>
      </Link>
    </li>
  );
}

interface ResourceArticleListProps {
  items: ResourceSummary[];
  label: string;
}

export function ResourceArticleList({
  items,
  label,
}: ResourceArticleListProps) {
  return (
    <ol
      aria-label={label}
      className="divide-y divide-line border-y border-line"
    >
      {items.map((item, index) => (
        <ResourceArticleRow key={item.id} item={item} index={index} />
      ))}
    </ol>
  );
}

/* -------------------------------------------------------------------------- */
/* Product link card                                                          */
/* -------------------------------------------------------------------------- */

export function ResourceProductCard({ link }: { link: ResourceProductLink }) {
  return (
    <Link
      href={link.href}
      className="group flex h-full flex-col rounded-xl border border-line bg-surface p-5 transition-[border-color,transform] duration-base ease-out hover:border-line-strong focus-visible:outline-offset-[-2px] motion-safe:hover:-translate-y-0.5 motion-reduce:transition-none"
    >
      <span className="flex items-start justify-between gap-3">
        <h3 className="text-[15px] font-medium text-foreground">
          {link.title}
        </h3>
        <ArrowUpRight
          aria-hidden="true"
          className="mt-0.5 size-4 shrink-0 text-faint transition-[transform,color] duration-base ease-out group-hover:text-foreground motion-reduce:transition-none motion-safe:group-hover:-translate-y-0.5 motion-safe:group-hover:translate-x-0.5"
        />
      </span>

      <span className="mt-2 text-sm leading-6 text-muted">
        {link.description}
      </span>
    </Link>
  );
}

/* -------------------------------------------------------------------------- */
/* Previous / next pagination                                                 */
/* -------------------------------------------------------------------------- */

interface ResourcePaginationProps {
  previous: ResourceSummary | null;
  next: ResourceSummary | null;
}

const paginationLinkClasses =
  "group flex min-h-24 flex-col justify-center gap-1.5 rounded-xl border border-line bg-surface px-5 py-4 transition-[border-color,transform] duration-base ease-out hover:border-line-strong focus-visible:outline-offset-[-2px] motion-safe:hover:-translate-y-0.5 motion-reduce:transition-none";

export function ResourcePagination({
  previous,
  next,
}: ResourcePaginationProps) {
  if (!previous && !next) {
    return null;
  }

  return (
    <nav aria-label="More in this collection" className="grid gap-4 sm:grid-cols-2">
      {previous && (
        <Link href={previous.url} className={paginationLinkClasses}>
          <span className="flex items-center gap-1.5 text-xs text-faint">
            <ArrowLeft
              aria-hidden="true"
              className="size-3.5 transition-transform duration-base ease-out motion-reduce:transition-none motion-safe:group-hover:-translate-x-0.5"
            />
            Previous
          </span>
          <span className="text-sm font-medium leading-6 text-foreground">
            {previous.title}
          </span>
          <span className="text-xs text-faint">
            {previous.readingTime} min read
          </span>
        </Link>
      )}

      {next && (
        <Link
          href={next.url}
          className={cn(
            paginationLinkClasses,
            "items-end text-right",
            !previous && "sm:col-start-2"
          )}
        >
          <span className="flex items-center gap-1.5 text-xs text-faint">
            Next
            <ArrowRight
              aria-hidden="true"
              className="size-3.5 transition-transform duration-base ease-out motion-reduce:transition-none motion-safe:group-hover:translate-x-0.5"
            />
          </span>
          <span className="text-sm font-medium leading-6 text-foreground">
            {next.title}
          </span>
          <span className="text-xs text-faint">
            {next.readingTime} min read
          </span>
        </Link>
      )}
    </nav>
  );
}

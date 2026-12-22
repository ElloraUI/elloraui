import Link from "next/link";

import { ArrowRight, ArrowUpRight } from "lucide-react";

import {
  resourceCategories,
  type ResourceCategoryId,
} from "@/config/resources";

interface ResourceCrossNavProps {
  currentCategoryId?: ResourceCategoryId;
}

/**
 * End-of-page navigation between library categories. Keeps exploration
 * inside Resources without repeating the top product links.
 */
export function ResourceCrossNav({ currentCategoryId }: ResourceCrossNavProps) {
  const otherCategories = resourceCategories.filter(
    (category) => category.id !== currentCategoryId
  );

  return (
    <aside
      aria-label="More resources"
      className="mt-14 rounded-2xl border border-line bg-soft/50 p-6 sm:p-8"
    >
      <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-faint">
        Keep reading
      </p>

      <div className="mt-5 grid gap-3 sm:grid-cols-2">
        {otherCategories.map((category) => (
          <Link
            key={category.id}
            href={category.href}
            className="group flex min-h-11 items-start justify-between gap-4 rounded-xl border border-line bg-surface p-4 transition-[border-color,transform] duration-base ease-out hover:border-line-strong focus-visible:outline-offset-[-2px] motion-safe:hover:-translate-y-0.5 motion-reduce:transition-none"
          >
            <span className="min-w-0">
              <span className="block text-sm font-medium text-foreground">
                {category.title}
              </span>
              <span className="mt-1 block text-xs leading-5 text-muted">
                {category.summary}
              </span>
            </span>

            <ArrowUpRight
              aria-hidden="true"
              className="mt-0.5 size-4 shrink-0 text-faint transition-[transform,color] duration-base ease-out group-hover:text-foreground motion-reduce:transition-none motion-safe:group-hover:-translate-y-0.5 motion-safe:group-hover:translate-x-0.5"
            />
          </Link>
        ))}
      </div>

      <div className="mt-5 border-t border-line pt-2">
        <Link
          href="/resources"
          className="group inline-flex min-h-11 items-center gap-1.5 text-sm font-medium text-foreground"
        >
          All resources
          <ArrowRight
            aria-hidden="true"
            className="size-4 transition-transform duration-base ease-out motion-reduce:transition-none motion-safe:group-hover:translate-x-0.5"
          />
        </Link>
      </div>
    </aside>
  );
}

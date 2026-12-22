import Link from "next/link";

import { ChevronRight } from "lucide-react";

import { cn } from "@/lib/cn";

export interface ResourceBreadcrumbItem {
  label: string;
  href?: string;
}

interface ResourceBreadcrumbProps {
  items: ResourceBreadcrumbItem[];
  className?: string;
}

export function ResourceBreadcrumb({
  items,
  className,
}: ResourceBreadcrumbProps) {
  return (
    <nav aria-label="Breadcrumb" className={className}>
      <ol className="flex flex-wrap items-center gap-x-1.5 gap-y-0.5 text-[13px] text-faint">
        {items.map((item, index) => {
          const current = index === items.length - 1;

          return (
            <li
              key={`${item.label}-${index}`}
              className="flex items-center gap-1.5"
            >
              {index > 0 && (
                <ChevronRight
                  aria-hidden="true"
                  className="size-3.5 shrink-0 text-line-strong"
                />
              )}

              {current || !item.href ? (
                <span
                  aria-current={current ? "page" : undefined}
                  className={cn(
                    "inline-flex min-h-11 items-center lg:min-h-8",
                    current ? "font-medium text-foreground" : undefined
                  )}
                >
                  {item.label}
                </span>
              ) : (
                <Link
                  href={item.href}
                  className="inline-flex min-h-11 items-center rounded-md transition-colors duration-fast ease-out hover:text-foreground lg:min-h-8"
                >
                  {item.label}
                </Link>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}

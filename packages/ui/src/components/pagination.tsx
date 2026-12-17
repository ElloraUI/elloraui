import * as React from "react";

import { useControllableState } from "../lib/a11y";
import { cn } from "../lib/cn";
import { cva, type VariantProps } from "../lib/variants";
import { focusRing } from "../lib/focus-ring";

/**
 * Pagination — page traversal over large datasets.
 *
 * - `Pagination` owns the current page (controlled or uncontrolled).
 * - Auto-ellipsis keeps first/last visible with "…" separators.
 * - Every control is a real button; Prev/Next disable at the ends.
 */

export interface PaginationProps
  extends Omit<React.HTMLAttributes<HTMLElement>, "onChange"> {
  page?: number;
  defaultPage?: number;
  onPageChange?: (page: number) => void;
  /** Total number of pages. */
  pageCount: number;
  /** Render the Previous / Next controls. */
  withDirectional?: boolean;
}

type PageItemValue = number | "ellipsis-start" | "ellipsis-end";

function clamp(value: number, count: number): number {
  return Math.min(Math.max(1, value), Math.max(1, count));
}

/** Page numbers + ellipsis markers, with both edges always visible. */
function buildItems(
  count: number,
  current: number,
  maxButtons: number
): PageItemValue[] {
  if (count <= maxButtons) {
    return Array.from({ length: count }, (_, i) => i + 1);
  }

  const last = count;
  let middleStart = Math.max(2, current - 1);
  let middleEnd = Math.min(last - 1, current + 1);

  const window = maxButtons - 4; // edges + two ellipses
  if (middleEnd - middleStart + 1 < window) {
    if (current <= 3) {
      middleEnd = Math.min(last - 1, middleStart + window - 1);
    } else if (current >= last - 2) {
      middleStart = Math.max(2, middleEnd - window + 1);
    }
  }

  const items: PageItemValue[] = [1];
  if (middleStart > 2) items.push("ellipsis-start");
  for (let i = middleStart; i <= middleEnd; i++) items.push(i);
  if (middleEnd < last - 1) items.push("ellipsis-end");
  items.push(last);

  return items;
}

const pageButton = cva(
  [
    "inline-flex h-9 min-w-9 select-none items-center justify-center rounded-md px-3 text-sm font-medium",
    "transition-colors duration-fast",
    focusRing,
    "disabled:pointer-events-none disabled:opacity-40",
  ],
  {
    variants: {
      variant: {
        default: "text-muted hover:bg-soft hover:text-foreground",
        active: "bg-foreground text-background",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  }
);

type PageButtonProps = React.ButtonHTMLAttributes<HTMLButtonElement> &
  VariantProps<typeof pageButton>;

function PageButton({ className, variant, ...props }: PageButtonProps) {
  return (
    <button type="button" className={cn(pageButton({ variant }), className)} {...props} />
  );
}

function ChevronIcon({ direction }: { direction: "prev" | "next" }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      className={cn("size-4", direction === "prev" && "rotate-180")}
    >
      <path d="m9 6 6 6-6 6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function Pagination({
  className,
  page,
  defaultPage = 1,
  onPageChange,
  pageCount,
  withDirectional = true,
  "aria-label": ariaLabel = "Pagination",
  ...props
}: PaginationProps) {
  const [internal, setInternal] = useControllableState<number>({
    value: page,
    defaultValue: defaultPage,
    onChange: onPageChange,
    name: "Pagination",
  });

  const current = clamp(internal, pageCount);
  const goTo = (next: number) => setInternal(clamp(next, pageCount));

  const items = React.useMemo(() => buildItems(pageCount, current, 7), [pageCount, current]);

  return (
    <nav
      aria-label={ariaLabel}
      className={cn("flex max-w-full flex-wrap items-center justify-center gap-1.5", className)}
      {...props}
    >
      {withDirectional && (
        <PageButton
          aria-label="Previous page"
          disabled={current <= 1}
          onClick={() => goTo(current - 1)}
          className="gap-1.5 px-2.5"
        >
          <ChevronIcon direction="prev" />
        </PageButton>
      )}

      {items.map((item, index) =>
        typeof item === "number" ? (
          <PageButton
            key={item}
            aria-current={item === current ? "page" : undefined}
            variant={item === current ? "active" : "default"}
            onClick={() => goTo(item)}
          >
            {item}
          </PageButton>
        ) : (
          <span
            key={`${item}-${index}`}
            aria-hidden="true"
            className="flex h-9 min-w-6 select-none items-center justify-center text-sm text-faint"
          >
            …
          </span>
        )
      )}

      {withDirectional && (
        <PageButton
          aria-label="Next page"
          disabled={current >= pageCount}
          onClick={() => goTo(current + 1)}
          className="gap-1.5 px-2.5"
        >
          <ChevronIcon direction="next" />
        </PageButton>
      )}
    </nav>
  );
}

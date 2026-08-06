import { ArrowLeft, ArrowRight } from "lucide-react";
import Link from "next/link";

interface Neighbor {
  url: string;
  data: {
    title: string;
  };
}

interface DocsPaginationProps {
  previous: Neighbor | null;
  next: Neighbor | null;
}

export function DocsPagination({
  previous,
  next,
}: DocsPaginationProps) {
  return (
    <div className="mt-20 flex items-stretch justify-between gap-4 border-t border-line pt-8">
      <div className="min-w-0 flex-1">
        {previous && (
          <Link
            href={previous.url}
            className="group flex max-w-[280px] flex-col gap-1.5 rounded-lg border border-line bg-surface px-5 py-4 transition-colors hover:border-line-strong"
          >
            <span className="flex items-center gap-1.5 text-xs text-faint">
              <ArrowLeft className="h-3.5 w-3.5 transition-transform duration-200 group-hover:-translate-x-0.5" />
              Previous
            </span>

            <span className="truncate text-sm font-medium text-foreground">
              {previous.data.title}
            </span>
          </Link>
        )}
      </div>

      <div className="min-w-0 flex-1 text-right">
        {next && (
          <Link
            href={next.url}
            className="group ml-auto flex max-w-[280px] flex-col gap-1.5 rounded-lg border border-line bg-surface px-5 py-4 text-right transition-colors hover:border-line-strong"
          >
            <span className="flex items-center justify-end gap-1.5 text-xs text-faint">
              Next
              <ArrowRight className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-0.5" />
            </span>

            <span className="truncate text-sm font-medium text-foreground">
              {next.data.title}
            </span>
          </Link>
        )}
      </div>
    </div>
  );
}
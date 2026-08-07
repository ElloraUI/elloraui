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
    <div className="mt-16 grid gap-4 border-t border-line pt-8 sm:grid-cols-2">
      {previous && (
        <Link
          href={previous.url}
          className="group flex min-h-20 flex-col justify-center gap-1 rounded-xl border border-line bg-surface px-5 py-4 transition-colors hover:border-line-strong"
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

      {next && (
        <Link
          href={next.url}
          className="group flex min-h-20 flex-col items-end justify-center gap-1 rounded-xl border border-line bg-surface px-5 py-4 text-right transition-colors hover:border-line-strong sm:col-start-2"
        >
          <span className="flex items-center gap-1.5 text-xs text-faint">
            Next
            <ArrowRight className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-0.5" />
          </span>

          <span className="truncate text-sm font-medium text-foreground">
            {next.data.title}
          </span>
        </Link>
      )}
    </div>
  );
}
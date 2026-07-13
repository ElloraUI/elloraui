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
    <div className="mt-20 flex justify-between border-t border-neutral-200 pt-8">
      <div>
        {previous && (
          <>
            <p className="text-xs uppercase tracking-wide text-neutral-500">
              Previous
            </p>

            <Link
              href={previous.url}
              className="mt-2 block font-medium hover:underline"
            >
              {previous.data.title}
            </Link>
          </>
        )}
      </div>

      <div className="text-right">
        {next && (
          <>
            <p className="text-xs uppercase tracking-wide text-neutral-500">
              Next
            </p>

            <Link
              href={next.url}
              className="mt-2 block font-medium hover:underline"
            >
              {next.data.title}
            </Link>
          </>
        )}
      </div>
    </div>
  );
}
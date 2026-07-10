function Skeleton({
  className,
}: {
  className?: string;
}) {
  return (
    <div
      className={[
        "animate-pulse rounded-lg bg-neutral-200/70",
        className,
      ].join(" ")}
    />
  );
}

export default function Loading() {
  return (
    <div className="mx-auto max-w-4xl space-y-12">
      {/* Breadcrumb */}
      <div className="flex items-center gap-2">
        <Skeleton className="h-4 w-16" />
        <Skeleton className="h-4 w-4 rounded-full" />
        <Skeleton className="h-4 w-28" />
      </div>

      {/* Heading */}
      <div className="space-y-5">
        <Skeleton className="h-12 w-2/3" />

        <Skeleton className="h-5 w-full" />
        <Skeleton className="h-5 w-5/6" />
        <Skeleton className="h-5 w-2/3" />
      </div>

      {/* Preview */}
      <Skeleton className="h-[360px] w-full rounded-3xl" />

      {/* Content */}
      <div className="space-y-6">
        <Skeleton className="h-8 w-48" />

        <div className="space-y-3">
          <Skeleton className="h-5 w-full" />
          <Skeleton className="h-5 w-full" />
          <Skeleton className="h-5 w-4/5" />
        </div>

        <Skeleton className="h-[220px] w-full rounded-2xl" />

        <Skeleton className="h-8 w-40" />

        <div className="space-y-3">
          <Skeleton className="h-5 w-full" />
          <Skeleton className="h-5 w-11/12" />
          <Skeleton className="h-5 w-3/4" />
        </div>
      </div>
    </div>
  );
}
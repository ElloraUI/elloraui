interface ComponentPreviewProps {
  children: React.ReactNode;
  label?: string;
  className?: string;
}

/**
 * A framed canvas for a live component demo. Used inside MDX docs as
 * `<ComponentPreview>…</ComponentPreview>`.
 */
export function ComponentPreview({
  children,
  label,
  className,
}: ComponentPreviewProps) {
  return (
    <div className="my-6">
      <div
        className={className}
        aria-label={label ?? "Live component preview"}
      >
        <div className="relative overflow-hidden rounded-xl border border-line bg-surface">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 dot-grid opacity-[0.45]"
            style={{ backgroundSize: "24px 24px" }}
          />

          <div className="relative flex min-h-[220px] w-full items-center justify-center p-10">
            {children}
          </div>
        </div>
      </div>
    </div>
  );
}
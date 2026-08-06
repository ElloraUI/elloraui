import { cn } from "@/lib/cn";

interface SectionBadgeProps {
  children: React.ReactNode;
  className?: string;
}

export function SectionBadge({
  children,
  className,
}: SectionBadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-3 text-xs font-medium uppercase tracking-[0.22em] text-faint",
        className
      )}
    >
      <span className="h-px w-6 bg-line-strong" />
      {children}
    </span>
  );
}
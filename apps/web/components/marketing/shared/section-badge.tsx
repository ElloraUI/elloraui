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
        "inline-flex items-center gap-2.5 text-xs font-semibold uppercase tracking-[0.28em] text-neutral-500",
        className
      )}
    >
      <span className="h-1.5 w-1.5 rounded-full bg-orange-500" />
      {children}
    </span>
  );
}
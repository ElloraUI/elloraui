import { cn } from "@/lib/cn";

export interface ProgressProps {
  value?: number;
  className?: string;
  "aria-label"?: string;
}

export function Progress({
  value = 0,
  className,
  "aria-label": ariaLabel = "Progress",
}: ProgressProps) {
  const clamped = Math.min(100, Math.max(0, value));

  return (
    <div
      role="progressbar"
      aria-valuenow={clamped}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-label={ariaLabel}
      className={cn(
        "h-2 w-full overflow-hidden rounded-full bg-soft",
        className
      )}
    >
      <div
        className="h-full rounded-full bg-accent transition-[width] duration-300 ease-out"
        style={{ width: `${clamped}%` }}
      />
    </div>
  );
}
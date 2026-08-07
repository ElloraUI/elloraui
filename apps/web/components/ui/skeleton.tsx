import { cn } from "@/lib/cn";

export function Skeleton({
  className,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn(
        "relative animate-pulse overflow-hidden rounded-md bg-soft",
        className
      )}
      {...props}
    />
  );
}
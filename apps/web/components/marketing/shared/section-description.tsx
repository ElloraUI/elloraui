import { cn } from "@/lib/cn";

interface SectionDescriptionProps {
  children: React.ReactNode;
  className?: string;
}

export function SectionDescription({
  children,
  className,
}: SectionDescriptionProps) {
  return (
    <p
      className={cn(
        "mt-6 max-w-2xl text-[17px] leading-[1.75] text-muted",
        className
      )}
    >
      {children}
    </p>
  );
}
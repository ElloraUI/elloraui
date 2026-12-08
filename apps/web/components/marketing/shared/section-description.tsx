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
        "mt-5 max-w-[60ch] text-[17px] leading-[1.7] text-muted",
        className
      )}
    >
      {children}
    </p>
  );
}

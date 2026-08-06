import { cn } from "@/lib/cn";

import { Reveal } from "./reveal";
import { SectionBadge } from "./section-badge";
import { SectionDescription } from "./section-description";

type SectionHeaderAlign = "center" | "left";
type SectionHeaderSize = "md" | "lg";

interface SectionHeaderProps {
  badge?: string;
  title: React.ReactNode;
  description?: React.ReactNode;
  align?: SectionHeaderAlign;
  size?: SectionHeaderSize;
  className?: string;
  titleClassName?: string;
}

export function SectionHeader({
  badge,
  title,
  description,
  align = "left",
  size = "lg",
  className,
  titleClassName,
}: SectionHeaderProps) {
  const titleStyles =
    size === "lg"
      ? "text-4xl md:text-5xl lg:text-[3.25rem]"
      : "text-3xl md:text-4xl";

  return (
    <Reveal
      className={cn(
        "max-w-3xl",
        align === "center" && "mx-auto text-center",
        className
      )}
    >
      {badge && <SectionBadge>{badge}</SectionBadge>}

      <h2
        className={cn(
          "mt-6 text-balance font-semibold leading-[1.05] tracking-[-0.03em]",
          titleStyles,
          titleClassName
        )}
      >
        {title}
      </h2>

      {description && (
        <SectionDescription>{description}</SectionDescription>
      )}
    </Reveal>
  );
}
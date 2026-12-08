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
  return (
    <Reveal
      className={cn(
        "max-w-3xl",
        align === "center" && "mx-auto text-center",
        className
      )}
    >
      {badge && (
        <div className={cn(align === "center" && "flex justify-center")}>
          <SectionBadge>{badge}</SectionBadge>
        </div>
      )}

      <h2
        className={cn(
          "mt-6 text-balance font-semibold tracking-[-0.03em] text-foreground",
          size === "lg" ? "text-display-lg" : "text-display-md",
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
import { cn } from "@/lib/cn";

import { Reveal } from "./reveal";
import { SectionBadge } from "./section-badge";
import { SectionDescription } from "./section-description";

interface SectionHeaderProps {
  badge: string;
  title: React.ReactNode;
  description?: React.ReactNode;
  align?: "center" | "left";
  className?: string;
}

export function SectionHeader({
  badge,
  title,
  description,
  align = "center",
  className,
}: SectionHeaderProps) {
  return (
    <Reveal
      className={cn(
        "max-w-3xl",
        align === "center" && "mx-auto text-center",
        className
      )}
    >
      <SectionBadge>{badge}</SectionBadge>

      <h2 className="mt-6 text-balance text-4xl font-semibold tracking-[-0.02em] md:text-5xl">
        {title}
      </h2>

      {description && (
        <SectionDescription>{description}</SectionDescription>
      )}
    </Reveal>
  );
}
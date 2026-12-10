import type { ComponentCategory } from "@/config/registry";
import { cn } from "@/lib/cn";
import { categoryIcons } from "@/lib/category-icons";

interface CategoryIconProps {
  category: ComponentCategory;
  className?: string;
}

export function CategoryIcon({ category, className }: CategoryIconProps) {
  const Icon = categoryIcons[category];

  return (
    <Icon
      aria-hidden="true"
      strokeWidth={1.75}
      className={cn("size-4 shrink-0", className)}
    />
  );
}

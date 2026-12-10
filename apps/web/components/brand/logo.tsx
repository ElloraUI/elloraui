import Image from "next/image";

import { cn } from "@/lib/cn";

const sizes = {
  sm: {
    mark: 20,
    markClass: "size-5",
    wordmark: "text-base tracking-[-0.045em]",
  },
  md: {
    mark: 28,
    markClass: "size-7",
    wordmark: "text-xl tracking-[-0.055em]",
  },
  lg: {
    mark: 40,
    markClass: "size-10",
    wordmark: "text-3xl tracking-[-0.055em]",
  },
} as const;

export type LogoSize = keyof typeof sizes;

export interface LogoProps {
  /** Render the mark alone, or the mark with the ElloraUI wordmark. */
  variant?: "wordmark" | "mark";
  size?: LogoSize;
  className?: string;
  /** Eager-load the mark for above-the-fold placements such as the navbar. */
  priority?: boolean;
}

/**
 * The ElloraUI lockup. The mark swaps with the site theme; the wordmark stays
 * live text so it remains selectable, legible, and crisp at every size.
 */
export function Logo({
  variant = "wordmark",
  size = "md",
  className,
  priority = false,
}: LogoProps) {
  const dimensions = sizes[size];

  const mark = (
    <span
      aria-hidden="true"
      className={cn(
        "relative flex shrink-0 items-center justify-center",
        dimensions.markClass,
      )}
    >
      <Image
        src="/logos/logo-black.svg"
        alt=""
        width={dimensions.mark}
        height={dimensions.mark}
        priority={priority}
        unoptimized
        className="block h-full w-full object-contain [.dark_&]:hidden"
      />
      <Image
        src="/logos/logo-white.svg"
        alt=""
        width={dimensions.mark}
        height={dimensions.mark}
        priority={priority}
        unoptimized
        className="hidden h-full w-full object-contain [.dark_&]:block"
      />
    </span>
  );

  if (variant === "mark") {
    return <span className={cn("inline-flex", className)}>{mark}</span>;
  }

  return (
    <span className={cn("inline-flex items-center gap-2.5", className)}>
      {mark}

      <span
        className={cn(
          "font-semibold text-foreground",
          dimensions.wordmark,
        )}
      >
        Ellora<span className="text-muted">UI</span>
      </span>
    </span>
  );
}

import type { CSSProperties, ReactNode } from "react";

import { cn } from "@/lib/cn";

export interface MarqueeProps {
  children: ReactNode;
  className?: string;
  /** Seconds for one full loop. Larger is slower. */
  speed?: number;
  reverse?: boolean;
  /** Pause while the pointer or keyboard focus is inside. */
  pauseOnHover?: boolean;
  fade?: boolean;
  gap?: number;
}

/**
 * CSS-driven, transform-only marquee that duplicates its content for a seamless
 * loop. The duplicate is hidden from assistive technology and inert, and
 * reduced-motion users get a normal horizontally scrollable row instead.
 */
export function Marquee({
  children,
  className,
  speed = 32,
  reverse = false,
  pauseOnHover = true,
  fade = true,
  gap = 16,
}: MarqueeProps) {
  return (
    <div
      className={cn("marquee relative flex overflow-hidden", className)}
      data-pause={pauseOnHover ? "true" : "false"}
      style={
        {
          "--marquee-duration": `${speed}s`,
          WebkitMaskImage: fade
            ? "linear-gradient(to right, transparent, black 8%, black 92%, transparent)"
            : undefined,
          maskImage: fade
            ? "linear-gradient(to right, transparent, black 8%, black 92%, transparent)"
            : undefined,
        } as CSSProperties
      }
    >
      <div
        className="marquee-track flex w-max"
        data-reverse={reverse ? "true" : "false"}
      >
        <div
          className="flex shrink-0 items-center"
          style={{ gap, paddingRight: gap }}
        >
          {children}
        </div>
        <div
          aria-hidden="true"
          inert
          className="flex shrink-0 items-center"
          style={{ gap, paddingRight: gap }}
        >
          {children}
        </div>
      </div>
    </div>
  );
}

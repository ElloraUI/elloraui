"use client";

import * as React from "react";

import { cn } from "../lib/cn";
import { clamp } from "../lib/motion-engine";
import { usePrefersReducedMotion } from "../lib/motion";

/** A card designed to sit inside `Marquee3D` with a consistent frame. */
export interface Marquee3DCardProps
  extends Omit<React.HTMLAttributes<HTMLDivElement>, "title"> {
  /** Optional eyebrow label above the title. */
  meta?: string;
  /** Card heading. */
  title: string;
  /** Short supporting copy. */
  description?: string;
  /** Optional image URL shown above the heading. */
  image?: string;
  /** Alt text for `image`. Decorative by default because the title labels the card. */
  imageAlt?: string;
  /** Optional custom content rendered below the description. */
  children?: React.ReactNode;
  /** Additional classes merged onto the card root. */
  className?: string;
}

/**
 * Default-looking card for `Marquee3D`: a quiet surface with an optional
 * image, eyebrow meta, title, description and custom children.
 */
export const Marquee3DCard = React.forwardRef<
  HTMLDivElement,
  Marquee3DCardProps
>(function Marquee3DCard(
  {
    meta,
    title,
    description,
    image,
    imageAlt = "",
    children,
    className,
    ...props
  },
  ref
) {
  return (
    <div
      ref={ref}
      className={cn(
        "flex w-full min-w-0 flex-col overflow-hidden rounded-[var(--radius-lg)] border border-line bg-surface p-4 text-left shadow-sm",
        className
      )}
      {...props}
    >
      {image ? (
        <img
          src={image}
          alt={imageAlt}
          loading="lazy"
          decoding="async"
          draggable={false}
          className="mb-3 aspect-[4/3] w-full rounded-[var(--radius-md)] border border-line object-cover"
        />
      ) : null}

      {meta ? (
        <span className="text-[10px] font-medium uppercase tracking-[0.16em] text-faint">
          {meta}
        </span>
      ) : null}

      <span
        className={cn(
          "text-[15px] font-medium leading-5 tracking-[-0.015em] text-foreground",
          meta && "mt-1.5"
        )}
      >
        {title}
      </span>

      {description ? (
        <span className="mt-1.5 text-[13px] leading-[1.5] text-muted">
          {description}
        </span>
      ) : null}

      {children ? <div className="mt-3">{children}</div> : null}
    </div>
  );
});

export interface Marquee3DProps
  extends Omit<React.HTMLAttributes<HTMLDivElement>, "children"> {
  /** Cards or arbitrary nodes to scroll in the wall. */
  items: React.ReactNode[];
  /** Number of vertical columns, clamped to 1–8 (and to the item count). */
  columns?: number;
  /** Seconds for one seamless loop of the longest column, clamped to 8–120. */
  speed?: number;
  /** Direction of the first column; neighbouring columns alternate. */
  direction?: "up" | "down";
  /** Backward tilt of the wall in degrees, clamped to 0–24. */
  tilt?: number;
  /** In-plane rotation of the wall in degrees, clamped to -18–18. */
  rotate?: number;
  /** Pause all columns while a pointer hovers the wall. Focus always pauses. */
  pauseOnHover?: boolean;
  /** Fade the top and bottom edges into the page background. */
  fade?: boolean;
  /** Accessible name for the marquee region. */
  label?: string;
  /** Additional classes merged onto the root element. */
  className?: string;
}

interface MarqueeColumn {
  items: React.ReactNode[];
  offset: number;
}

function finiteOr(value: number, fallback: number): number {
  return Number.isFinite(value) ? value : fallback;
}

/**
 * Marquee3D — a tilted, perspective wall of cards that scrolls in alternating
 * vertical columns. The loop is pure CSS (duplicated tracks translating by
 * -50% for a seamless wrap), pauses on hover and keyboard focus, and collapses
 * to a flat, scrollable grid when the user prefers reduced motion.
 *
 * The component fills its parent and enforces a minimum height of `20rem`.
 * Give the parent an explicit height, or pass a height class.
 */
export const Marquee3D = React.forwardRef<HTMLDivElement, Marquee3DProps>(
  function Marquee3D(
    {
      items,
      columns = 4,
      speed = 38,
      direction = "up",
      tilt = 16,
      rotate = -8,
      pauseOnHover = true,
      fade = true,
      label = "3D marquee",
      className,
      ...props
    },
    ref
  ) {
    const reducedMotion = usePrefersReducedMotion();
    const colCount = clamp(
      Math.round(finiteOr(columns, 4)),
      1,
      Math.max(1, Math.min(8, items.length || 1))
    );
    const duration = clamp(finiteOr(speed, 38), 8, 120);
    const tiltAngle = clamp(finiteOr(tilt, 16), 0, 24);
    const rotateAngle = clamp(finiteOr(rotate, -8), -18, 18);

    const columnsData = React.useMemo<MarqueeColumn[]>(() => {
      const buckets: React.ReactNode[][] = Array.from(
        { length: colCount },
        () => []
      );

      items.forEach((item, index) => {
        buckets[index % colCount].push(item);
      });

      return buckets.map((columnItems, index) => ({
        items: columnItems,
        offset: index,
      }));
    }, [items, colCount]);

    const rootProps = {
      ref,
      role: "region" as const,
      "aria-label": label,
      ...props,
    };

    if (items.length === 0) {
      return (
        <div
          {...rootProps}
          className={cn(
            "relative isolate h-full min-h-80 w-full overflow-hidden bg-background",
            className
          )}
        />
      );
    }

    if (reducedMotion) {
      return (
        <div
          {...rootProps}
          data-reduced-motion="true"
          className={cn(
            "relative isolate h-full min-h-80 w-full overflow-y-auto bg-background",
            className
          )}
        >
          <div
            className="grid gap-3 p-3"
            style={{
              gridTemplateColumns: `repeat(${colCount}, minmax(0, 1fr))`,
            }}
          >
            {items.map((item, index) => (
              <div key={index} className="min-w-0">
                {item}
              </div>
            ))}
          </div>
        </div>
      );
    }

    return (
      <div
        {...rootProps}
        className={cn(
          "relative isolate h-full min-h-80 w-full overflow-hidden bg-background",
          className
        )}
      >
        <div
          data-slot="marquee-3d-stage"
          data-pause-hover={pauseOnHover ? "true" : "false"}
          className={cn(
            "marquee-3d-stage absolute inset-0 overflow-hidden",
            fade && "marquee-3d-mask"
          )}
          style={{ perspective: "var(--perspective, 1000px)" }}
        >
          <div
            className="absolute left-1/2 top-1/2 flex h-[140%] w-[140%] gap-4"
            style={{
              transform: `translate(-50%, -50%) rotateX(${tiltAngle}deg) rotateZ(${rotateAngle}deg)`,
              transformStyle: "preserve-3d",
            }}
          >
            {columnsData.map((column) => {
              const reversed =
                (direction === "down" && column.offset % 2 === 0) ||
                (direction === "up" && column.offset % 2 === 1);

              return (
                <div
                  key={column.offset}
                  className="relative h-full min-w-0 flex-1 overflow-hidden"
                >
                  <div
                    data-slot="marquee-3d-track"
                    data-direction={reversed ? "down" : "up"}
                    className="marquee-3d-track flex flex-col"
                    style={{
                      animationDuration: `${duration}s`,
                      animationDirection: reversed ? "reverse" : "normal",
                    }}
                  >
                    {[0, 1].map((copy) => (
                      <div
                        key={copy}
                        className="flex shrink-0 flex-col"
                        aria-hidden={copy === 1 ? "true" : undefined}
                        {...(copy === 1 ? { inert: true as const } : {})}
                      >
                        {column.items.map((item, index) => (
                          <div key={index} className="mb-4 min-w-0 last:mb-0">
                            {item}
                          </div>
                        ))}
                      </div>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    );
  }
);

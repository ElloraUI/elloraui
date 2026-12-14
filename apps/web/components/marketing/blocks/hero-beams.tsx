"use client";

import Link from "next/link";
import { useId, useRef } from "react";

import { Button } from "@elloraui/ui";
import { motion, useInView, useReducedMotion } from "framer-motion";
import { ArrowRight } from "lucide-react";

export interface HeroAction {
  label: string;
  href: string;
}

export interface HeroAnnouncement {
  label: string;
  href?: string;
}

export interface HeroBeamsProps {
  /** Small pill above the headline. Pass `null` to hide it. */
  announcement?: HeroAnnouncement | null;
  /** Headline content. Keep it to two or three lines. */
  title?: React.ReactNode;
  description?: string;
  primaryAction?: HeroAction;
  secondaryAction?: HeroAction;
  /** Optional copyable install command. Pass `null` to hide it. */
  installCommand?: string | null;
  /** Use 2 when the block is embedded inside another page heading. */
  headingLevel?: 1 | 2;
  /** Tighter spacing and type for cards and previews. */
  compact?: boolean;
  className?: string;
}

const columns = [8, 22, 36, 50, 64, 78, 92];

const beams = [
  { left: 8, duration: 11, delay: 0, opacity: 0.55 },
  { left: 22, duration: 15, delay: 3.2, opacity: 0.35 },
  { left: 50, duration: 13, delay: 1.4, opacity: 0.5 },
  { left: 78, duration: 17, delay: 6, opacity: 0.3 },
  { left: 92, duration: 12, delay: 4.5, opacity: 0.42 },
];

export function HeroBeams({
  announcement = { label: "New · Hero blocks", href: "/blocks" },
  title = (
    <>
      Signal, without
      <span className="block text-muted">the noise.</span>
    </>
  ),
  description = "Thin beams travel down quiet columns. Enough motion to feel alive, never enough to compete with the sentence.",
  primaryAction = { label: "Start building", href: "/docs/getting-started/installation" },
  secondaryAction = { label: "Browse components", href: "/components" },
  installCommand = "pnpm dlx @elloraui/cli add hero-beams",
  headingLevel = 1,
  compact = false,
  className = "",
}: HeroBeamsProps = {}) {
  const reduceMotion = useReducedMotion();
  const sectionRef = useRef<HTMLElement | null>(null);
  const inView = useInView(sectionRef, { margin: "160px 0px" });
  const headingId = useId();
  const Heading = headingLevel === 1 ? "h1" : "h2";

  return (
    <section
      ref={sectionRef}
      aria-labelledby={headingId}
      className={[
        "relative isolate flex overflow-hidden border-b border-line bg-background @container",
        compact
          ? "min-h-[26rem] px-5 py-16"
          : "min-h-[42rem] px-5 py-24 sm:px-8 sm:py-28 lg:min-h-[46rem]",
        className,
      ]
        .filter(Boolean)
        .join(" ")}
    >
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_50%_40%_at_50%_0%,var(--soft),transparent_75%)]" />

        {columns.map((left) => (
          <div
            key={left}
            className="absolute inset-y-0 w-px bg-line/70"
            style={{ left: `${left}%` }}
          />
        ))}

        {beams.map((beam) => (
          <div
            key={beam.left}
            className="absolute inset-y-0 w-px overflow-hidden"
            style={{ left: `${beam.left}%` }}
          >
            <motion.span
              className="absolute inset-x-0 top-0 h-full"
              style={{
                opacity: beam.opacity,
                backgroundImage:
                  "linear-gradient(to bottom, transparent 43%, color-mix(in oklab, var(--foreground) 72%, transparent) 50%, transparent 57%)",
              }}
              animate={
                reduceMotion || !inView
                  ? { y: "0%" }
                  : { y: ["-100%", "100%"] }
              }
              transition={
                reduceMotion
                  ? { duration: 0 }
                  : {
                      duration: beam.duration,
                      delay: beam.delay,
                      repeat: Infinity,
                      ease: "linear",
                    }
              }
            />
          </div>
        ))}

        <div className="absolute inset-x-0 bottom-0 h-px bg-line" />
      </div>

      <div className="relative z-10 mx-auto flex w-full max-w-3xl flex-col items-center text-center">
        {announcement &&
          (announcement.href ? (
            <Link
              href={announcement.href}
              className="inline-flex items-center gap-2 rounded-full border border-line bg-surface px-3 py-1 text-[11px] font-medium text-muted shadow-xs transition-colors hover:border-line-strong hover:text-foreground"
            >
              <span aria-hidden="true" className="size-1.5 rounded-full bg-foreground/70" />
              {announcement.label}
            </Link>
          ) : (
            <span className="inline-flex items-center gap-2 rounded-full border border-line bg-surface px-3 py-1 text-[11px] font-medium text-muted shadow-xs">
              <span aria-hidden="true" className="size-1.5 rounded-full bg-foreground/70" />
              {announcement.label}
            </span>
          ))}

        <Heading
          id={headingId}
          className={[
            "mt-7 text-balance font-semibold leading-[0.98] tracking-[-0.05em] text-foreground",
            compact
              ? "text-[clamp(1.75rem,8cqw,3rem)]"
              : "text-[clamp(2.25rem,7cqw,4.75rem)]",
          ].join(" ")}
        >
          {title}
        </Heading>

        <p
          className={[
            "mx-auto mt-6 max-w-xl text-pretty leading-8 text-muted",
            compact ? "text-sm" : "text-[17px]",
          ].join(" ")}
        >
          {description}
        </p>

        <div className="mt-9 flex w-full flex-col items-center justify-center gap-3 sm:w-auto sm:flex-row">
          <Button asChild size={compact ? "md" : "lg"}>
            <Link href={primaryAction.href}>
              {primaryAction.label}
              <ArrowRight aria-hidden="true" className="size-4" />
            </Link>
          </Button>
          <Button asChild variant="secondary" size={compact ? "md" : "lg"}>
            <Link href={secondaryAction.href}>{secondaryAction.label}</Link>
          </Button>
        </div>

        {installCommand && (
          <div className="mt-8 flex max-w-full items-center gap-2 rounded-full border border-line bg-soft px-3.5 py-1.5 font-mono text-[11px] text-muted">
            <span aria-hidden="true" className="text-faint">
              $
            </span>
            <code className="truncate">{installCommand}</code>
          </div>
        )}
      </div>
    </section>
  );
}

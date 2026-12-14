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

export interface HeroAuroraProps {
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

const grain =
  "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='180' height='180'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)' opacity='0.5'/%3E%3C/svg%3E\")";

const glow = (amount: number) =>
  `radial-gradient(circle at 50% 50%, color-mix(in oklab, var(--foreground) ${amount}%, transparent), transparent 70%)`;

export function HeroAurora({
  announcement = { label: "New · Hero blocks", href: "/blocks" },
  title = (
    <>
      A quieter
      <span className="block text-muted">kind of loud.</span>
    </>
  ),
  description = "A soft field of light with a little grain. Felt in the room, not seen on the screen.",
  primaryAction = { label: "Open the blocks", href: "/blocks" },
  secondaryAction = { label: "Read the docs", href: "/docs" },
  installCommand = "pnpm dlx @elloraui/cli add hero-aurora",
  headingLevel = 1,
  compact = false,
  className = "",
}: HeroAuroraProps = {}) {
  const reduceMotion = useReducedMotion();
  const sectionRef = useRef<HTMLElement | null>(null);
  const inView = useInView(sectionRef, { margin: "160px 0px" });
  const headingId = useId();
  const Heading = headingLevel === 1 ? "h1" : "h2";
  const animate = !(reduceMotion || !inView);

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
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 overflow-hidden">
        <motion.div
          className="absolute -left-[10%] -top-[30%] size-[42rem] rounded-full blur-[100px]"
          style={{ backgroundImage: glow(11) }}
          animate={
            animate
              ? { x: [0, 60, -20, 0], y: [0, 34, 10, 0], opacity: [0.45, 0.7, 0.5, 0.45] }
              : { x: 0, y: 0, opacity: 0.55 }
          }
          transition={
            animate
              ? { duration: 32, repeat: Infinity, ease: "easeInOut" }
              : { duration: 0 }
          }
        />

        <motion.div
          className="absolute -bottom-[35%] right-[-8%] size-[38rem] rounded-full blur-[110px]"
          style={{ backgroundImage: glow(8) }}
          animate={
            animate
              ? { x: [0, -48, 18, 0], y: [0, -26, -8, 0], opacity: [0.4, 0.6, 0.42, 0.4] }
              : { x: 0, y: 0, opacity: 0.48 }
          }
          transition={
            animate
              ? { duration: 38, repeat: Infinity, ease: "easeInOut", delay: 2 }
              : { duration: 0 }
          }
        />

        <motion.div
          className="absolute left-[38%] top-[22%] size-[24rem] rounded-full blur-[90px]"
          style={{ backgroundImage: glow(6) }}
          animate={
            animate
              ? { x: [0, 26, -14, 0], y: [0, 22, -18, 0], opacity: [0.3, 0.5, 0.32, 0.3] }
              : { x: 0, y: 0, opacity: 0.36 }
          }
          transition={
            animate
              ? { duration: 26, repeat: Infinity, ease: "easeInOut", delay: 1 }
              : { duration: 0 }
          }
        />

        <div
          className="absolute inset-0 opacity-[0.035] mix-blend-soft-light"
          style={{ backgroundImage: grain }}
        />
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

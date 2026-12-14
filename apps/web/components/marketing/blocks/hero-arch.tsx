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

export interface HeroArchProps {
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

const arches = [
  { width: 760, opacity: 0.16 },
  { width: 600, opacity: 0.24 },
  { width: 440, opacity: 0.36 },
  { width: 280, opacity: 0.5 },
];

const centerX = 640;
const baseY = 760;
const centerY = 490;

function archPath(width: number): string {
  const half = width / 2;

  return [
    `M ${centerX - half} ${baseY}`,
    `L ${centerX - half} ${centerY}`,
    `A ${half} ${half} 0 0 1 ${centerX + half} ${centerY}`,
    `L ${centerX + half} ${baseY}`,
  ].join(" ");
}

export function HeroArch({
  announcement = { label: "New · Hero blocks", href: "/blocks" },
  title = (
    <>
      Built like a temple.
      <span className="block text-muted">Shipped like code.</span>
    </>
  ),
  description = "A quiet opening for products that would rather be remembered than noticed. Type, rhythm and one hairline arch.",
  primaryAction = { label: "See all blocks", href: "/blocks" },
  secondaryAction = { label: "Read the docs", href: "/docs" },
  installCommand = "pnpm dlx @elloraui/cli add hero-arch",
  headingLevel = 1,
  compact = false,
  className = "",
}: HeroArchProps = {}) {
  const reduceMotion = useReducedMotion();
  const sectionRef = useRef<HTMLElement | null>(null);
  const inView = useInView(sectionRef, { margin: "160px 0px" });
  const headingId = useId();
  const glowId = `arch-glow-${useId().replace(/[^a-zA-Z0-9_-]/g, "")}`;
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
        <svg
          viewBox="0 0 1200 800"
          preserveAspectRatio="xMidYMid slice"
          className="h-full w-full"
          fill="none"
        >
          <defs>
            <radialGradient id={glowId} cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="var(--foreground)" stopOpacity="0.09" />
              <stop offset="65%" stopColor="var(--foreground)" stopOpacity="0.025" />
              <stop offset="100%" stopColor="var(--foreground)" stopOpacity="0" />
            </radialGradient>
          </defs>

          <ellipse
            cx={centerX}
            cy={centerY}
            rx="300"
            ry="250"
            fill={`url(#${glowId})`}
          />

          <motion.g
            animate={
              reduceMotion || !inView
                ? { opacity: 0.86 }
                : { opacity: [0.72, 1, 0.72] }
            }
            transition={
              reduceMotion
                ? { duration: 0 }
                : { duration: 9, repeat: Infinity, ease: "easeInOut" }
            }
          >
            {arches.map((arch, index) => (
              <motion.path
                key={arch.width}
                d={archPath(arch.width)}
                stroke={
                  index === arches.length - 1
                    ? "var(--foreground)"
                    : "var(--line-strong)"
                }
                strokeWidth="1"
                strokeLinecap="round"
                strokeOpacity={arch.opacity}
                initial={
                  reduceMotion
                    ? { pathLength: 1, opacity: 1 }
                    : { pathLength: 0, opacity: 0 }
                }
                whileInView={{ pathLength: 1, opacity: 1 }}
                viewport={{ once: true, margin: "-10%" }}
                transition={{
                  duration: reduceMotion ? 0 : 1.9,
                  delay: reduceMotion ? 0 : index * 0.14,
                  ease: [0.22, 1, 0.36, 1],
                }}
              />
            ))}

            <motion.path
              d={`M 120 ${baseY} H 1080`}
              stroke="var(--line-strong)"
              strokeWidth="1"
              strokeOpacity="0.5"
              initial={reduceMotion ? { pathLength: 1 } : { pathLength: 0 }}
              whileInView={{ pathLength: 1 }}
              viewport={{ once: true }}
              transition={{
                duration: reduceMotion ? 0 : 1.6,
                delay: reduceMotion ? 0 : 0.5,
                ease: [0.22, 1, 0.36, 1],
              }}
            />
          </motion.g>
        </svg>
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

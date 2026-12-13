"use client";

import Link from "next/link";
import { useEffect, useRef, useState, type ReactNode } from "react";

import { ArrowRight, ArrowUpRight, Check, Copy, Sparkles } from "lucide-react";
import {
  MotionConfig,
  motion,
  useReducedMotion,
  useScroll,
  useTransform,
} from "framer-motion";

import { Container } from "@/components/layout";
import { RegistryWorkbench } from "@/components/marketing/hero/registry-workbench";
import { MagneticButton } from "@/components/ui/magnetic-button";

import { MOTION } from "@/lib/motion";

const fadeUp = (delay: number) => ({
  initial: { opacity: 0, y: 16 },
  animate: { opacity: 1, y: 0 },
  transition: {
    duration: 0.7,
    delay,
    ease: MOTION.ease,
  },
});

/* -------------------------------------------------------------------------- */
/* Technology logos (monochrome, follow the theme via currentColor)           */
/* -------------------------------------------------------------------------- */

interface IconProps {
  className?: string;
}

function ReactIcon({ className }: IconProps) {
  return (
    <svg
      viewBox="-11.5 -10.23174 23 20.46348"
      fill="none"
      className={className}
      aria-hidden="true"
    >
      <circle r="2.05" fill="currentColor" />
      <g stroke="currentColor" strokeWidth="1">
        <ellipse rx="11" ry="4.2" />
        <ellipse rx="11" ry="4.2" transform="rotate(60)" />
        <ellipse rx="11" ry="4.2" transform="rotate(120)" />
      </g>
    </svg>
  );
}

function TypeScriptIcon({ className }: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      className={className}
      aria-hidden="true"
    >
      <path d="M1.125 0C.502 0 0 .502 0 1.125v21.75C0 23.498.502 24 1.125 24h21.75c.623 0 1.125-.502 1.125-1.125V1.125C24 .502 23.498 0 22.875 0zm17.363 9.75c.612 0 1.154.037 1.627.111a6.38 6.38 0 0 1 1.306.34v2.458a3.95 3.95 0 0 0-.643-.361 5.093 5.093 0 0 0-.717-.26 5.453 5.453 0 0 0-1.426-.2c-.3 0-.573.028-.819.086a2.1 2.1 0 0 0-.623.242c-.17.104-.3.229-.393.374a.888.888 0 0 0-.14.49c0 .196.053.373.156.529.104.156.252.304.443.444s.423.276.696.41c.273.135.582.274.926.416.47.197.892.407 1.266.628.374.222.695.473.963.753.268.279.472.598.614.957.142.359.214.776.214 1.253 0 .657-.125 1.21-.373 1.656a3.033 3.033 0 0 1-1.012 1.085 4.38 4.38 0 0 1-1.487.596c-.566.12-1.163.18-1.79.18a9.916 9.916 0 0 1-1.84-.164 5.544 5.544 0 0 1-1.512-.493v-2.63a5.033 5.033 0 0 0 3.237 1.2c.333 0 .624-.03.872-.09.249-.06.456-.144.623-.25.166-.108.29-.234.373-.38a1.023 1.023 0 0 0-.074-1.089 2.12 2.12 0 0 0-.537-.5 5.597 5.597 0 0 0-.807-.444 27.72 27.72 0 0 0-1.007-.436c-.918-.383-1.602-.852-2.053-1.405-.45-.553-.676-1.222-.676-2.005 0-.614.123-1.141.369-1.582.246-.441.58-.804 1.004-1.089a4.494 4.494 0 0 1 1.47-.629 7.536 7.536 0 0 1 1.77-.201zm-15.113.188h9.563v2.166H9.506v9.646H6.789v-9.646H3.375z" />
    </svg>
  );
}

function TailwindIcon({ className }: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      className={className}
      aria-hidden="true"
    >
      <path d="M12.001 4.8c-3.2 0-5.2 1.6-6 4.8 1.2-1.6 2.6-2.2 4.2-1.8.913.228 1.565.89 2.288 1.624C13.666 10.618 15.027 12 18.001 12c3.2 0 5.2-1.6 6-4.8-1.2 1.6-2.6 2.2-4.2 1.8-.913-.228-1.565-.89-2.288-1.624C16.337 6.182 14.976 4.8 12.001 4.8zm-6 7.2c-3.2 0-5.2 1.6-6 4.8 1.2-1.6 2.6-2.2 4.2-1.8.913.228 1.565.89 2.288 1.624 1.177 1.194 2.538 2.576 5.512 2.576 3.2 0 5.2-1.6 6-4.8-1.2 1.6-2.6 2.2-4.2 1.8-.913-.228-1.565-.89-2.288-1.624C10.337 13.382 8.976 12 6.001 12z" />
    </svg>
  );
}

function NextIcon({ className }: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      className={className}
      aria-hidden="true"
    >
      <path d="M18.665 21.978C16.758 23.255 14.465 24 12 24 5.377 24 0 18.623 0 12S5.377 0 12 0s12 5.377 12 12c0 3.583-1.574 6.801-4.067 9.001L9.219 7.2H7.2v9.596h1.615V9.251l9.85 12.727Zm-3.332-8.533 1.6 2.061V7.2h-1.6v6.245Z" />
    </svg>
  );
}

/**
 * Framer Motion mark. Swap in the official Motion logo SVG if you prefer
 * the newer brand mark.
 */
function MotionIcon({ className }: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      className={className}
      aria-hidden="true"
    >
      <path d="M4 0h16v8h-8zM4 8h8l8 8H4zM4 16h8v8z" />
    </svg>
  );
}

const technologies = [
  { name: "React", Icon: ReactIcon },
  { name: "TypeScript", Icon: TypeScriptIcon },
  { name: "Tailwind CSS", Icon: TailwindIcon },
  { name: "Next.js", Icon: NextIcon },
  { name: "Motion", Icon: MotionIcon },
];

/* -------------------------------------------------------------------------- */
/* Animated headline                                                          */
/* -------------------------------------------------------------------------- */

const HEADLINE_LINES = [["Components,"], ["carved", "to", "perfection."]];

function HeadlineWord({
  children,
  index,
  isLast,
}: {
  children: string;
  index: number;
  isLast: boolean;
}) {
  const delay = 0.12 + index * 0.09;

  return (
    <span className="relative mr-[0.22em] inline-block last:mr-0">
      {/* Each word rises out of a mask, as if cut from the block */}
      <span className="-mb-[0.14em] block overflow-hidden pb-[0.14em]">
        <motion.span
          className="inline-block will-change-transform"
          initial={{ y: "105%", opacity: 0, filter: "blur(8px)" }}
          animate={{ y: "0%", opacity: 1, filter: "blur(0px)" }}
          transition={{ duration: 0.85, delay, ease: MOTION.ease }}
        >
          {children}
        </motion.span>
      </span>

      {/* A thin rule is drawn under the final word */}
      {isLast && (
        <motion.span
          aria-hidden="true"
          className="absolute inset-x-0 -bottom-[0.14em] h-[2px] origin-left rounded-full bg-foreground/80"
          initial={{ scaleX: 0 }}
          animate={{ scaleX: 1 }}
          transition={{ duration: 0.9, delay: delay + 0.55, ease: MOTION.ease }}
        />
      )}
    </span>
  );
}

function AnimatedHeadline() {
  let wordIndex = 0;

  return (
    <h1
      aria-label="Components, carved to perfection."
      className="mt-8 max-w-3xl text-[clamp(2.5rem,5.5vw,4.5rem)] font-semibold leading-[1.04] tracking-[-0.045em] text-foreground"
    >
      {HEADLINE_LINES.map((line, lineIndex) => (
        <span key={lineIndex} aria-hidden="true" className="block">
          {line.map((word, position) => {
            const index = wordIndex++;
            const isLastWord =
              lineIndex === HEADLINE_LINES.length - 1 &&
              position === line.length - 1;

            return (
              <HeadlineWord key={word} index={index} isLast={isLastWord}>
                {word}
              </HeadlineWord>
            );
          })}
        </span>
      ))}
    </h1>
  );
}

/* -------------------------------------------------------------------------- */
/* Border beam                                                                */
/* -------------------------------------------------------------------------- */

interface BorderBeamProps {
  /** Length of the travelling beam, in px. */
  size?: number;
  /** Seconds for one full lap around the border. */
  duration?: number;
  /** Corner radius of the host element, in px (keeps the path aligned). */
  radius?: number;
  className?: string;
}

/**
 * A thin light that travels along the border of its parent. The parent must
 * be `relative` and have its own border radius equal to `radius`.
 * The beam is masked to the 1px border box, so only the edge glows.
 */
function BorderBeam({
  size = 56,
  duration = 4.5,
  radius = 4,
  className = "",
}: BorderBeamProps) {
  const reduceMotion = useReducedMotion();

  if (reduceMotion) {
    return null;
  }

  return (
    <span
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 rounded-[inherit] border border-transparent [mask-clip:padding-box,border-box] [mask-composite:intersect] [mask-image:linear-gradient(transparent,transparent),linear-gradient(#000,#000)]"
    >
      <motion.span
        className={`absolute aspect-square bg-gradient-to-l from-blue-500 via-blue-500/50 to-transparent ${className}`}
        style={{
          width: size,
          offsetPath: `rect(0 auto auto 0 round ${radius}px)`,
        }}
        initial={{ offsetDistance: "0%" }}
        animate={{ offsetDistance: "100%" }}
        transition={{
          duration,
          ease: "linear",
          repeat: Infinity,
        }}
      />
    </span>
  );
}

/* -------------------------------------------------------------------------- */
/* Call-to-action buttons                                                     */
/* -------------------------------------------------------------------------- */

/** Shared geometry so both buttons always sit on the same baseline. */
const CTA_BASE =
  "relative inline-flex h-12 items-center justify-center gap-2 whitespace-nowrap rounded-[4px] text-sm font-medium leading-none outline-none transition-all duration-200 focus-visible:ring-2 focus-visible:ring-blue-500/60 focus-visible:ring-offset-2 focus-visible:ring-offset-background";

function PrimaryCta() {
  return (
    <Link
      href="/docs/getting-started/installation"
      className={`${CTA_BASE} group min-w-[11rem] border border-blue-400/30 bg-gradient-to-b from-blue-500 to-blue-700 px-9 text-white shadow-[0_3px_0_0_#1e40af,0_5px_12px_rgba(37,99,235,0.18)] hover:-translate-y-0.5 hover:from-blue-500 hover:to-blue-600 hover:shadow-[0_4px_0_0_#1e40af,0_7px_16px_rgba(37,99,235,0.24)] active:translate-y-[2px] active:shadow-none`}
    >
      Get started
      <ArrowRight
        className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5"
        aria-hidden="true"
      />
    </Link>
  );
}

function SecondaryCta() {
  return (
    <Link
      href="#components"
      className={`${CTA_BASE} group min-w-[11rem] border border-line bg-surface px-7 text-foreground hover:border-line-strong hover:bg-soft`}
    >
      <BorderBeam radius={4} />
      Browse components
      <ArrowUpRight
        className="h-4 w-4 text-muted transition-all duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-foreground"
        aria-hidden="true"
      />
    </Link>
  );
}

/* -------------------------------------------------------------------------- */
/* Install command chip                                                       */
/* -------------------------------------------------------------------------- */

const INSTALL_COMMAND = "pnpm dlx @elloraui/cli add button";

function InstallCommand() {
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!copied) {
      return;
    }

    const timeout = window.setTimeout(() => setCopied(false), 1800);

    return () => window.clearTimeout(timeout);
  }, [copied]);

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(INSTALL_COMMAND);
      setCopied(true);
    } catch {
      setCopied(false);
    }
  }

  return (
    <button
      type="button"
      onClick={handleCopy}
      aria-label={
        copied ? "Command copied" : `Copy command: ${INSTALL_COMMAND}`
      }
      className="group inline-flex items-center gap-3 rounded-lg border border-line bg-surface px-3.5 py-2 font-mono text-xs text-muted transition-colors duration-200 hover:border-line-strong hover:text-foreground"
    >
      <span className="text-faint" aria-hidden="true">
        $
      </span>
      <span>{INSTALL_COMMAND}</span>
      {copied ? (
        <Check className="h-3.5 w-3.5 text-foreground" aria-hidden="true" />
      ) : (
        <Copy
          className="h-3.5 w-3.5 text-faint transition-colors group-hover:text-foreground"
          aria-hidden="true"
        />
      )}
    </button>
  );
}

/* -------------------------------------------------------------------------- */
/* Product preview frame                                                      */
/* -------------------------------------------------------------------------- */

function BrowserFrame({ children }: { children: ReactNode }) {
  return (
    <div className="relative rounded-2xl border border-line bg-surface shadow-xl">
      <div
        aria-hidden="true"
        className="flex items-center gap-3 border-b border-line px-4 py-3"
      >
        <div className="flex gap-1.5">
          <span className="h-2.5 w-2.5 rounded-full bg-line-strong" />
          <span className="h-2.5 w-2.5 rounded-full bg-line-strong" />
          <span className="h-2.5 w-2.5 rounded-full bg-line-strong" />
        </div>

        <div className="mx-auto flex h-6 w-full max-w-xs items-center justify-center rounded-md bg-soft text-[11px] text-faint">
          elloraui.com/components
        </div>

        <div className="w-[42px]" />
      </div>

      <div className="p-2 sm:p-3">{children}</div>
    </div>
  );
}

function ProductPreview() {
  const ref = useRef<HTMLDivElement>(null);
  const reduceMotion = useReducedMotion();

  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "start 0.35"],
  });

  const rotateX = useTransform(
    scrollYProgress,
    [0, 1],
    reduceMotion ? [0, 0] : [12, 0],
  );
  const scale = useTransform(
    scrollYProgress,
    [0, 1],
    reduceMotion ? [1, 1] : [0.94, 1],
  );

  return (
    <div
      id="components"
      ref={ref}
      className="relative mx-auto mt-16 w-full max-w-6xl scroll-mt-24 px-4 sm:mt-20"
      style={{ perspective: "1400px" }}
    >
      <motion.div
        style={{ rotateX, scale, transformOrigin: "50% 0%" }}
        className="will-change-transform"
      >
        <BrowserFrame>
          <RegistryWorkbench />
        </BrowserFrame>
      </motion.div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* Hero                                                                       */
/* -------------------------------------------------------------------------- */

export function Hero() {
  return (
    <MotionConfig reducedMotion="user">
      {/* Plain surface: white in light mode, dark in dark mode. */}
      <section className="relative isolate overflow-hidden bg-background">
        <Container size="xl">
          <div className="relative mx-auto flex max-w-5xl flex-col items-center px-4 pt-20 text-center sm:pt-28 lg:pt-32">
            {/* Announcement */}
            <motion.div {...fadeUp(0)}>
              <Link
                href="/components#category-cards"
                className="group inline-flex items-center gap-2 rounded-full border border-line bg-surface py-1.5 pl-2 pr-3.5 text-xs font-medium text-muted transition-colors duration-200 hover:border-line-strong hover:text-foreground"
              >
                <span className="flex h-5 w-5 items-center justify-center rounded-full bg-soft text-foreground">
                  <Sparkles className="h-3 w-3" aria-hidden="true" />
                </span>

                <span>New in v0.2.0 — the Cards family</span>

                <ArrowRight
                  className="h-3.5 w-3.5 text-faint transition-transform duration-200 group-hover:translate-x-0.5 group-hover:text-foreground"
                  aria-hidden="true"
                />
              </Link>
            </motion.div>

            <AnimatedHeadline />

            {/* Description */}
            <motion.p
              {...fadeUp(0.5)}
              className="mt-6 max-w-xl text-base leading-7 text-muted sm:text-lg"
            >
              40+ accessible React components for Tailwind CSS and Motion. Like
              the temples of Ellora, each one is cut from a single piece: one
              file you copy, own and shape.
            </motion.p>

            {/* CTA buttons */}
            <motion.div
              {...fadeUp(0.6)}
              className="mt-8 flex w-full flex-col items-center justify-center gap-3 sm:w-auto sm:flex-row sm:gap-4"
            >
              <MagneticButton>
                <PrimaryCta />
              </MagneticButton>

              <SecondaryCta />
            </motion.div>

            {/* Install command */}
            <motion.div {...fadeUp(0.68)} className="mt-5">
              <InstallCommand />
            </motion.div>

            {/* Technology logos */}
            <motion.ul
              {...fadeUp(0.76)}
              aria-label="Built with"
              className="mt-12 flex flex-wrap items-center justify-center gap-x-8 gap-y-4 sm:gap-x-10"
            >
              {technologies.map(({ name, Icon }) => (
                <li
                  key={name}
                  title={name}
                  className="text-faint transition-colors duration-200 hover:text-foreground"
                >
                  <Icon className="h-6 w-auto sm:h-7" />
                  <span className="sr-only">{name}</span>
                </li>
              ))}
            </motion.ul>
          </div>

          <ProductPreview />
        </Container>

        <div className="h-20 sm:h-28" />
      </section>
    </MotionConfig>
  );
}
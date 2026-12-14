"use client";

import Link from "next/link";
import { useEffect, useId, useRef, useState } from "react";

import { Button } from "@elloraui/ui";
import { useInView, useReducedMotion } from "framer-motion";
import { ArrowRight } from "lucide-react";

export interface HeroAction {
  label: string;
  href: string;
}

export interface HeroAnnouncement {
  label: string;
  href?: string;
}

export interface HeroDotFieldProps {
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

const spacing = 26;
const baseRadius = 1.05;
const baseAlpha = 0.17;
const influenceRadius = 150;

export function HeroDotField({
  announcement = { label: "New · Hero blocks", href: "/blocks" },
  title = (
    <>
      A grid that
      <span className="block text-muted">notices you.</span>
    </>
  ),
  description = "Dots lean toward the pointer, then settle. The background responds; the message stays exactly where it is.",
  primaryAction = { label: "Explore the blocks", href: "/blocks" },
  secondaryAction = { label: "Read the docs", href: "/docs" },
  installCommand = "pnpm dlx @elloraui/cli add hero-dot-field",
  headingLevel = 1,
  compact = false,
  className = "",
}: HeroDotFieldProps = {}) {
  const reduceMotion = useReducedMotion();
  const sectionRef = useRef<HTMLElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const inView = useInView(sectionRef, { margin: "160px 0px" });
  const [finePointer, setFinePointer] = useState(false);
  const headingId = useId();
  const Heading = headingLevel === 1 ? "h1" : "h2";

  useEffect(() => {
    const query = window.matchMedia("(pointer: fine)");
    const update = () => setFinePointer(query.matches);

    update();
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    const section = sectionRef.current;

    if (!canvas || !section) return;

    const sectionEl: HTMLElement = section;
    const canvasEl: HTMLCanvasElement = canvas;

    const ctx = canvasEl.getContext("2d");
    if (!ctx) return;

    const context: CanvasRenderingContext2D = ctx;

    let width = 0;
    let height = 0;
    let frame = 0;
    let running = false;
    let color = "#888888";

    const pointer = {
      x: 0,
      y: 0,
      targetX: 0,
      targetY: 0,
      active: false,
    };

    function readColor() {
      const value = getComputedStyle(sectionEl)
        .getPropertyValue("--foreground")
        .trim();

      if (value) color = value;
    }

    function paint(animatePointer: boolean) {
      if (!ctx || width === 0 || height === 0) return;

      if (animatePointer && pointer.active) {
        pointer.x += (pointer.targetX - pointer.x) * 0.16;
        pointer.y += (pointer.targetY - pointer.y) * 0.16;
      }

      ctx.clearRect(0, 0, width, height);
      ctx.fillStyle = color;

      for (let y = spacing / 2; y < height; y += spacing) {
        for (let x = spacing / 2; x < width; x += spacing) {
          let radius = baseRadius;
          let alpha = baseAlpha;

          if (pointer.active) {
            const dx = x - pointer.x;
            const dy = y - pointer.y;
            const distance = Math.hypot(dx, dy);

            if (distance < influenceRadius) {
              const falloff = 1 - distance / influenceRadius;
              const eased = falloff * falloff;

              radius += eased * 1.9;
              alpha += eased * 0.55;
            }
          }

          ctx.globalAlpha = alpha;
          ctx.beginPath();
          ctx.arc(x, y, radius, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      ctx.globalAlpha = 1;
    }

    function loop() {
      if (!running) return;

      paint(true);
      frame = requestAnimationFrame(loop);
    }

    function start() {
      if (running) return;

      running = true;
      frame = requestAnimationFrame(loop);
    }

    function stop() {
      running = false;
      cancelAnimationFrame(frame);
    }

    function resize() {
      const rect = sectionEl.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);

      width = Math.max(1, rect.width);
      height = Math.max(1, rect.height);
      canvasEl.width = Math.round(width * dpr);
      canvasEl.height = Math.round(height * dpr);
      context.setTransform(dpr, 0, 0, dpr, 0, 0);

      if (!pointer.active) {
        pointer.x = width / 2;
        pointer.y = height / 2;
        pointer.targetX = pointer.x;
        pointer.targetY = pointer.y;
      }

      readColor();
      paint(false);
    }

    function onPointerMove(event: PointerEvent) {
      const rect = canvasEl.getBoundingClientRect();

      pointer.targetX = event.clientX - rect.left;
      pointer.targetY = event.clientY - rect.top;

      if (!pointer.active) {
        pointer.x = pointer.targetX;
        pointer.y = pointer.targetY;
      }

      pointer.active = true;
    }

    function onPointerLeave() {
      pointer.active = false;
    }

    const resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(sectionEl);

    const themeObserver = new MutationObserver(() => {
      readColor();
      if (!running) paint(false);
    });
    themeObserver.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["class"],
    });

    const interactive = finePointer && !reduceMotion;

    if (interactive) {
      sectionEl.addEventListener("pointermove", onPointerMove, { passive: true });
      sectionEl.addEventListener("pointerleave", onPointerLeave);
      sectionEl.addEventListener("pointercancel", onPointerLeave);
    }

    resize();

    if (interactive && inView) {
      start();
    } else {
      paint(false);
    }

    return () => {
      stop();
      resizeObserver.disconnect();
      themeObserver.disconnect();
      sectionEl.removeEventListener("pointermove", onPointerMove);
      sectionEl.removeEventListener("pointerleave", onPointerLeave);
      sectionEl.removeEventListener("pointercancel", onPointerLeave);
    };
  }, [finePointer, inView, reduceMotion]);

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
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10 h-full w-full mask-fade-edges"
      />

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

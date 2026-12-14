"use client";

import * as React from "react";

import {
  motion,
  useInView,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
} from "framer-motion";

import {
  ArrowUpRight,
  Boxes,
  Briefcase,
  Check,
  Code2,
  Globe,
  Plus,
} from "lucide-react";

import {
  Avatar,
  Badge,
  Button,
  CardDescription,
  CardTitle,
  FeatureCard,
  GlassCard,
  IconButton,
  ImageCard,
  ProductCard,
  ProfileCard,
  SpotlightCard,
  StatsCard,
  TiltCard,
} from "@elloraui/ui";

function useSvgId() {
  return React.useId().replace(/[^a-zA-Z0-9_-]/g, "");
}

/**
 * Card thumbnails live above the catalogue card's stretched link, so pointer
 * movement is forwarded to the real package components instead of capturing
 * the click. Nothing here navigates; the card link stays the only target for
 * an empty click.
 */
function useRemotePointer(
  ref: React.RefObject<HTMLElement | null>,
  enabled: boolean,
) {
  React.useEffect(() => {
    const node = ref.current;
    if (!enabled || !node) return;

    const target: HTMLElement = node;
    let inside = false;

    function send(type: string, source: PointerEvent | null) {
      target.dispatchEvent(
        new PointerEvent(type, {
          bubbles: true,
          cancelable: true,
          composed: true,
          clientX: source?.clientX ?? 0,
          clientY: source?.clientY ?? 0,
          pointerId: source?.pointerId ?? 1,
          pointerType: "mouse",
          isPrimary: true,
        }),
      );
    }

    function onPointerMove(event: PointerEvent) {
      if (event.pointerType === "touch") return;

      const rect = target.getBoundingClientRect();
      const next =
        event.clientX >= rect.left &&
        event.clientX <= rect.right &&
        event.clientY >= rect.top &&
        event.clientY <= rect.bottom;

      if (next !== inside) {
        inside = next;
        send(next ? "pointerover" : "pointerout", event);
      }

      if (next) send("pointermove", event);
    }

    window.addEventListener("pointermove", onPointerMove, { passive: true });

    return () => {
      window.removeEventListener("pointermove", onPointerMove);
      if (inside) send("pointerout", null);
    };
  }, [enabled, ref]);
}

function usePointerShift(
  ref: React.RefObject<HTMLElement | null>,
  enabled: boolean,
) {
  const x = useMotionValue(0);
  const y = useMotionValue(0);

  React.useEffect(() => {
    if (!enabled) {
      x.set(0);
      y.set(0);
      return;
    }

    function onPointerMove(event: PointerEvent) {
      if (event.pointerType === "touch") return;

      const rect = ref.current?.getBoundingClientRect();
      if (!rect || rect.width === 0 || rect.height === 0) return;

      const inside =
        event.clientX >= rect.left &&
        event.clientX <= rect.right &&
        event.clientY >= rect.top &&
        event.clientY <= rect.bottom;

      x.set(inside ? (event.clientX - rect.left) / rect.width - 0.5 : 0);
      y.set(inside ? (event.clientY - rect.top) / rect.height - 0.5 : 0);
    }

    window.addEventListener("pointermove", onPointerMove, { passive: true });
    return () => window.removeEventListener("pointermove", onPointerMove);
  }, [enabled, ref, x, y]);

  return {
    x: useSpring(x, { stiffness: 90, damping: 22 }),
    y: useSpring(y, { stiffness: 90, damping: 22 }),
  };
}

export function FeatureCardPreview() {
  return (
    <div className="w-[268px]">
      <FeatureCard
        padding="sm"
        visual={
          <span className="flex size-10 items-center justify-center rounded-lg bg-amber-400 text-amber-950 shadow-[inset_0_1px_0_rgba(255,255,255,0.45)] dark:bg-amber-300">
            <Boxes className="size-5" aria-hidden="true" />
          </span>
        }
        title="Shared query cache"
        description="Invalidate once. Every route agrees."
        action={
          <span className="pointer-events-none translate-y-1 opacity-0 transition-[opacity,transform] duration-300 ease-standard group-data-[preview=live]:pointer-events-auto group-data-[preview=live]:translate-y-0 group-data-[preview=live]:opacity-100 focus-within:pointer-events-auto focus-within:translate-y-0 focus-within:opacity-100 motion-reduce:transition-none [@media(hover:none)]:pointer-events-auto [@media(hover:none)]:translate-y-0 [@media(hover:none)]:opacity-100">
            <Button
              size="xs"
              variant="ghost"
              data-preview-control
              className="h-7 px-2 text-[11px] text-amber-700 hover:bg-amber-500/10 hover:text-amber-800 dark:text-amber-300 dark:hover:text-amber-200"
            >
              See the schema
              <ArrowUpRight className="size-3.5" aria-hidden="true" />
            </Button>
          </span>
        }
      />
    </div>
  );
}

export function GlassCardPreview() {
  const frameRef = React.useRef<HTMLDivElement>(null);
  const reduceMotion = useReducedMotion();
  const inView = useInView(frameRef, { margin: "80px" });
  const shift = usePointerShift(frameRef, inView && !reduceMotion);

  const leftX = useTransform(shift.x, [-0.5, 0.5], [-26, 26]);
  const leftY = useTransform(shift.y, [-0.5, 0.5], [-18, 18]);
  const rightX = useTransform(shift.x, [-0.5, 0.5], [20, -20]);
  const rightY = useTransform(shift.y, [-0.5, 0.5], [16, -16]);

  return (
    <div
      ref={frameRef}
      className="relative flex h-[206px] w-[336px] items-center justify-center overflow-hidden rounded-xl"
    >
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-[linear-gradient(135deg,#0f766e,#0e7490_52%,#115e59)]"
      />

      <motion.div
        aria-hidden="true"
        className="absolute -left-14 -top-16 size-60 rounded-full bg-[#2dd4bf] opacity-80 blur-2xl"
        style={{ x: leftX, y: leftY }}
      />
      <motion.div
        aria-hidden="true"
        className="absolute -bottom-20 -right-10 size-56 rounded-full bg-[#f59e0b] opacity-60 blur-3xl"
        style={{ x: rightX, y: rightY }}
      />
      <div
        aria-hidden="true"
        className="absolute right-8 top-6 size-24 rounded-full border border-white/30"
      />
      <div
        aria-hidden="true"
        className="absolute bottom-7 left-9 h-px w-32 bg-white/30"
      />

      <GlassCard
        className="relative w-[252px] bg-surface/70 shadow-xl"
        padding="sm"
        blur="md"
        highlight
      >
        <div className="flex items-center justify-between gap-3">
          <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-muted">
            Studio
          </span>
          <Badge size="sm" variant="soft">
            Live
          </Badge>
        </div>

        <CardTitle className="mt-3 text-[17px]">One soft surface.</CardTitle>
        <CardDescription className="text-[13px] leading-5">
          Files, feedback and approvals behind the same pane.
        </CardDescription>

        <div className="mt-4 flex items-center gap-2 text-[11px] font-medium text-muted">
          <span
            aria-hidden="true"
            className="size-1.5 rounded-full bg-teal-500"
          />
          Backdrop blur on
        </div>
      </GlassCard>
    </div>
  );
}

function CoralArt() {
  const id = useSvgId();

  return (
    <div className="size-full transition-transform duration-500 ease-standard motion-safe:group-data-[preview=live]:scale-[1.04] motion-reduce:transition-none">
      <svg
        viewBox="0 0 320 140"
        preserveAspectRatio="xMidYMid slice"
        className="size-full"
        aria-hidden="true"
        focusable="false"
      >
        <defs>
          <linearGradient id={`${id}-sky`} x1="0" y1="0" x2="1" y2="1">
            <stop stopColor="#fb923c" />
            <stop offset="1" stopColor="#e11d48" />
          </linearGradient>
          <linearGradient id={`${id}-sea`} x1="0" y1="0" x2="0" y2="1">
            <stop stopColor="#0f766e" />
            <stop offset="1" stopColor="#042f2e" />
          </linearGradient>
        </defs>

        <rect width="320" height="140" fill={`url(#${id}-sky)`} />
        <circle cx="252" cy="35" r="22" fill="#fde68a" />
        <path
          d="M0 94 C52 76 92 78 140 90 C196 104 252 100 320 80 V140 H0 Z"
          fill={`url(#${id}-sea)`}
        />
        <path
          d="M0 108 C60 98 110 100 162 110 C218 121 268 116 320 102"
          fill="none"
          stroke="#5eead4"
          strokeWidth="1.5"
          opacity="0.45"
        />
        <path
          d="M34 94 L58 62 L82 94"
          fill="none"
          stroke="#fed7aa"
          strokeWidth="1.5"
          opacity="0.8"
        />
        <path
          d="M196 92 L214 72 L232 92"
          fill="none"
          stroke="#fed7aa"
          strokeWidth="1.5"
          opacity="0.6"
        />
      </svg>

      <span className="absolute bottom-2 left-3 font-mono text-[9px] uppercase tracking-[0.2em] text-white/80">
        Liguria · 07:40
      </span>
    </div>
  );
}

export function ImageCardPreview() {
  return (
    <ImageCard
      className="w-[250px]"
      image={<CoralArt />}
      aspect="wide"
      imagePosition="top"
      badge="Journal"
      title="Field notes, no. 12"
      description="A slow Ligurian morning."
      padding="sm"
    />
  );
}

function IndigoArt() {
  const id = useSvgId();

  return (
    <div
      className="relative h-20 w-full overflow-hidden"
      style={{
        background:
          "linear-gradient(135deg,#312e81 0%,#1e1b4b 58%,#0f172a 100%)",
      }}
    >
      <svg
        viewBox="0 0 320 96"
        preserveAspectRatio="xMidYMid slice"
        className="size-full"
        aria-hidden="true"
        focusable="false"
      >
        <defs>
          <radialGradient id={`${id}-glow`}>
            <stop stopColor="#a5b4fc" stopOpacity="0.55" />
            <stop offset="1" stopColor="#a5b4fc" stopOpacity="0" />
          </radialGradient>
        </defs>

        <circle cx="232" cy="24" r="94" fill={`url(#${id}-glow)`} />
        <ellipse
          cx="230"
          cy="86"
          rx="58"
          ry="8"
          fill="#818cf8"
          opacity="0.22"
        />

        <g transform="translate(188 12)">
          <path d="M0 24 L22 2 H62 L84 24 Z" fill="#c7d2fe" />
          <rect x="39" y="24" width="6" height="40" rx="3" fill="#a5b4fc" />
          <rect x="24" y="62" width="36" height="5" rx="2.5" fill="#a5b4fc" />
          <path
            d="M4 24 L80 24 L96 80 H-12 Z"
            fill="#e0e7ff"
            opacity="0.12"
          />
        </g>

        <path
          d="M18 70 C54 58 88 60 122 70"
          fill="none"
          stroke="#c7d2fe"
          strokeWidth="1"
          opacity="0.35"
        />
      </svg>

      <span className="absolute left-3 top-2.5 font-mono text-[9px] uppercase tracking-[0.2em] text-indigo-200/75">
        Atelier 04
      </span>
    </div>
  );
}

export function ProductCardPreview() {
  const [added, setAdded] = React.useState(false);
  const timer = React.useRef<number | null>(null);

  React.useEffect(() => {
    return () => {
      if (timer.current) window.clearTimeout(timer.current);
    };
  }, []);

  function onAdd() {
    setAdded(true);
    if (timer.current) window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setAdded(false), 1600);
  }

  return (
    <div className="relative w-[248px]">
      <ProductCard
        className="w-full"
        image={<IndigoArt />}
        imageAspect="auto"
        name="Arc task light"
        price="$148"
        category="Lighting"
        badge="New"
        padding="sm"
      />

      <Button
        size="xs"
        aria-label={added ? "Added Arc task light" : "Add Arc task light"}
        data-preview-control
        onClick={onAdd}
        className="pointer-events-auto absolute right-2.5 top-2.5 z-20 min-w-[64px] bg-indigo-600 px-2.5 text-[11px] text-white shadow-md hover:bg-indigo-500 dark:bg-indigo-500 dark:hover:bg-indigo-400"
      >
        {added ? (
          <>
            <Check className="size-3.5" aria-hidden="true" />
            Added
          </>
        ) : (
          <>
            <Plus className="size-3.5" aria-hidden="true" />
            Add
          </>
        )}
      </Button>
    </div>
  );
}

const socialLinks = [
  { label: "GitHub", icon: Code2 },
  { label: "LinkedIn", icon: Briefcase },
  { label: "Website", icon: Globe },
];

export function ProfileCardPreview() {
  const [active, setActive] = React.useState<string | null>(null);
  const timer = React.useRef<number | null>(null);

  React.useEffect(() => {
    return () => {
      if (timer.current) window.clearTimeout(timer.current);
    };
  }, []);

  function onSocial(label: string) {
    setActive(label);
    if (timer.current) window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setActive(null), 1400);
  }

  return (
    <ProfileCard
      className="w-[248px] p-3"
      padding="sm"
      avatar={
        <Avatar
          size="lg"
          fallback="AR"
          aria-label="Ari Ramos"
          className="bg-rose-500 text-sm font-semibold text-white ring-2 ring-rose-200/70 dark:ring-rose-400/25"
        />
      }
      name="Ari Ramos"
      designation="Staff Product Designer"
      status="Available"
      social={
        <>
          {socialLinks.map(({ label, icon: Icon }) => {
            const copied = active === label;
            return (
              <IconButton
                key={label}
                size="xs"
                variant="outline"
                aria-label={copied ? `${label} link copied` : label}
                data-preview-control
                onClick={() => onSocial(label)}
                className={[
                  "pointer-events-auto transition-colors",
                  copied
                    ? "border-rose-400 text-rose-600 dark:border-rose-400/60 dark:text-rose-300"
                    : "hover:border-rose-300 hover:text-rose-600 dark:hover:border-rose-400/50 dark:hover:text-rose-300",
                ].join(" ")}
              >
                {copied ? (
                  <Check className="size-3.5" aria-hidden="true" />
                ) : (
                  <Icon className="size-3.5" aria-hidden="true" />
                )}
              </IconButton>
            );
          })}
        </>
      }
    />
  );
}

export function SpotlightCardPreview() {
  const cardRef = React.useRef<HTMLDivElement>(null);
  const reduceMotion = useReducedMotion();
  const inView = useInView(cardRef, { margin: "80px" });
  useRemotePointer(cardRef, inView && !reduceMotion);

  return (
    <SpotlightCard
      ref={cardRef}
      padding="sm"
      className="w-[272px]"
      spotlightColor="#0ea5e9"
      spotlightIntensity={0.16}
      spotlightRadius={260}
    >
      <div className="flex items-center justify-between gap-3">
        <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-sky-700 dark:text-sky-300">
          Edge latency
        </span>
        <Badge size="sm" variant="soft">
          p95
        </Badge>
      </div>

      <div className="mt-4 flex items-baseline gap-1.5">
        <span className="text-3xl font-medium tracking-[-0.03em] text-foreground">
          38
        </span>
        <span className="text-sm font-medium text-muted">ms</span>
      </div>

      <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-soft">
        <span className="block h-full w-[72%] rounded-full bg-sky-500/80" />
      </div>

      <p className="mt-3 text-xs leading-5 text-muted">
        Across 14 regions. No cold starts.
      </p>
    </SpotlightCard>
  );
}

export function StatsCardPreview() {
  const frameRef = React.useRef<HTMLDivElement>(null);
  const reduceMotion = useReducedMotion();
  const inView = useInView(frameRef, { once: true, margin: "0px" });
  const [value, setValue] = React.useState(0);

  React.useEffect(() => {
    if (!inView || reduceMotion) return;

    let frame = 0;
    const start = performance.now();
    const duration = 900;

    function tick(now: number) {
      const progress = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - progress, 3);
      setValue(Math.round(8420 * eased));

      if (progress < 1) frame = requestAnimationFrame(tick);
    }

    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [inView, reduceMotion]);

  const drawn = inView;
  const shownValue = reduceMotion ? 8420 : value;

  return (
    <div ref={frameRef} className="w-[260px]">
      <StatsCard
        className="w-full"
        label="Weekly activations"
        value={shownValue.toLocaleString("en-US")}
        change={{ value: "+18%", label: "vs last week", positive: true }}
        description="New teams in six markets."
        chart={
          <svg
            className="h-6 w-full text-emerald-500 dark:text-emerald-400"
            viewBox="0 0 120 24"
            preserveAspectRatio="none"
            aria-hidden="true"
            focusable="false"
          >
            <motion.path
              d="M0 19 L18 15 L34 17 L52 10 L70 13 L88 7 L104 9 L120 4 L120 24 L0 24 Z"
              fill="currentColor"
              initial={{ opacity: 0 }}
              animate={{ opacity: drawn ? 0.12 : 0 }}
              transition={{ duration: reduceMotion ? 0 : 0.5 }}
            />
            <motion.path
              d="M0 19 L18 15 L34 17 L52 10 L70 13 L88 7 L104 9 L120 4"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
              initial={{ pathLength: 0, opacity: 0 }}
              animate={
                drawn ? { pathLength: 1, opacity: 1 } : undefined
              }
              transition={{
                duration: reduceMotion ? 0 : 0.9,
                ease: [0.2, 0, 0, 1],
                delay: reduceMotion ? 0 : 0.15,
              }}
            />
          </svg>
        }
      />
    </div>
  );
}

export function TiltCardPreview() {
  const cardRef = React.useRef<HTMLDivElement>(null);
  const reduceMotion = useReducedMotion();
  const inView = useInView(cardRef, { margin: "80px" });
  useRemotePointer(cardRef, inView && !reduceMotion);

  return (
    <TiltCard
      ref={cardRef}
      padding="sm"
      className="w-[264px]"
      maxTilt={9}
      hoverScale={1.02}
      spotlightColor="#84cc16"
      spotlightOpacity={0.16}
      spotlightRadius={240}
    >
      <div className="flex items-center justify-between gap-3">
        <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-lime-700 dark:text-lime-300">
          Sprint 24
        </span>
        <span className="rounded-full bg-lime-500/15 px-2 py-0.5 text-[10px] font-medium text-lime-700 dark:text-lime-300">
          On track
        </span>
      </div>

      <div className="mt-6">
        <p className="text-2xl font-medium leading-tight tracking-[-0.03em] text-foreground">
          Depth you can feel.
        </p>
        <p className="mt-2 text-xs leading-5 text-muted">
          Move the pointer. The surface leans, then settles.
        </p>
      </div>

      <div className="mt-4 flex items-center gap-2">
        <span className="h-1 flex-1 overflow-hidden rounded-full bg-soft-strong">
          <span className="block h-full w-[68%] rounded-full bg-lime-500" />
        </span>
        <span className="font-mono text-[10px] text-faint">68%</span>
      </div>
    </TiltCard>
  );
}

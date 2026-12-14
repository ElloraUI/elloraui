"use client";

import { useRef } from "react";
import {
  AnimatePresence,
  motion,
  useAnimationFrame,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
  type MotionValue,
} from "framer-motion";

import {
  mcpIntegrations,
  mix,
  type MCPIntegration,
  type MCPRing,
} from "./mcp.constants";

interface RingConfig {
  /** Orbit radius as a percentage of the container size. */
  radius: number;
  /** Degrees per second at normal speed. */
  speed: number;
  direction: 1 | -1;
  /** Starting angle in degrees (-90 is 12 o'clock). */
  offset: number;
}

const rings: Record<MCPRing, RingConfig> = {
  outer: { radius: 42, speed: 5, direction: 1, offset: -90 },
  inner: { radius: 28, speed: 7, direction: -1, offset: -30 },
};

const ringOrder: MCPRing[] = ["outer", "inner"];

const toRadians = (degrees: number) => (degrees * Math.PI) / 180;
const round = (value: number) => Math.round(value * 1000) / 1000;

/* -------------------------------------------------------------------------- */
/* Orbit item                                                                 */
/* -------------------------------------------------------------------------- */

interface OrbitItemProps {
  integration: MCPIntegration;
  angle: number;
  config: RingConfig;
  time: MotionValue<number>;
  isActive: boolean;
  isDimmed: boolean;
  onHover: (name: string | null) => void;
  onPin: (name: string) => void;
}

function OrbitItem({
  integration,
  angle,
  config,
  time,
  isActive,
  isDimmed,
  onHover,
  onPin,
}: OrbitItemProps) {
  const { icon: Icon, color, name } = integration;

  const position = (axis: "x" | "y") => (seconds: number) => {
    const theta = toRadians(
      angle + config.direction * config.speed * seconds,
    );
    const value =
      50 +
      config.radius * (axis === "x" ? Math.cos(theta) : Math.sin(theta));

    return `${round(value)}%`;
  };

  const left = useTransform(time, position("x"));
  const top = useTransform(time, position("y"));

  return (
    <motion.li
      style={{ left, top }}
      className="absolute z-20 -translate-x-1/2 -translate-y-1/2"
    >
      <motion.button
        type="button"
        tabIndex={-1}
        aria-label={`${name}, planned MCP integration`}
        onPointerEnter={() => onHover(name)}
        onPointerLeave={() => onHover(null)}
        onClick={() => onPin(name)}
        whileHover={{ scale: 1.16 }}
        whileTap={{ scale: 0.94 }}
        animate={{ opacity: isDimmed ? 0.35 : 1 }}
        transition={{ type: "spring", stiffness: 380, damping: 24 }}
        className="flex size-11 items-center justify-center rounded-full border border-line bg-surface shadow-[0_10px_24px_-18px_rgba(10,10,11,0.5)] transition-[background-color,border-color,box-shadow] duration-300 dark:shadow-none sm:size-14 lg:size-16"
        style={{
          color,
          borderColor: isActive ? mix(color, 55) : undefined,
          backgroundColor: isActive ? mix(color, 12) : undefined,
          boxShadow: isActive
            ? `0 0 0 6px ${mix(color, 12)}, 0 18px 40px -12px ${mix(color, 60)}`
            : undefined,
        }}
      >
        <Icon
          aria-hidden="true"
          focusable="false"
          className="size-5 sm:size-6 lg:size-7"
        />
      </motion.button>
    </motion.li>
  );
}

/* -------------------------------------------------------------------------- */
/* Centre panel                                                               */
/* -------------------------------------------------------------------------- */

function CenterPanel({ active }: { active: MCPIntegration | null }) {
  return (
    <div className="pointer-events-none absolute inset-0 z-10 flex items-center justify-center">
      <div className="flex w-[40%] max-w-[12rem] flex-col items-center text-center">
        <AnimatePresence mode="wait" initial={false}>
          {active ? (
            <motion.div
              key={active.name}
              initial={{ opacity: 0, y: 8, filter: "blur(4px)" }}
              animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
              exit={{ opacity: 0, y: -6, filter: "blur(4px)" }}
              transition={{ duration: 0.22 }}
              className="flex flex-col items-center"
            >
              <span
                className="flex size-10 items-center justify-center rounded-full sm:size-14"
                style={{ color: active.color, backgroundColor: mix(active.color, 14) }}
              >
                <active.icon aria-hidden="true" className="size-5 sm:size-7" />
              </span>

              <p className="mt-3 text-balance text-[13px] font-medium leading-tight tracking-tight text-foreground sm:text-base">
                {active.name}
              </p>
              <p className="mt-1 text-[11px] text-muted sm:text-xs">
                {active.kind}
              </p>
              <span
                className="mt-3 rounded-full border px-2.5 py-1 font-mono text-[9px] uppercase tracking-[0.16em] sm:text-[10px]"
                style={{
                  color: active.color,
                  borderColor: mix(active.color, 35),
                }}
              >
                Planned · Soon
              </span>
            </motion.div>
          ) : (
            <motion.div
              key="idle"
              initial={{ opacity: 0, y: 8, filter: "blur(4px)" }}
              animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
              exit={{ opacity: 0, y: -6, filter: "blur(4px)" }}
              transition={{ duration: 0.22 }}
            >
              <p className="text-balance text-[13px] font-medium leading-[1.35] tracking-tight text-foreground sm:text-base">
                Built for your AI workflow
              </p>
              <p className="mt-2 text-[10.5px] leading-[1.5] text-muted sm:text-xs">
                One interface. Multiple agents.
              </p>
              <p className="mt-4 font-mono text-[9px] uppercase tracking-[0.16em] text-faint">
                Hover to explore
              </p>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* Orbit                                                                      */
/* -------------------------------------------------------------------------- */

interface MCPOrbitProps {
  active: MCPIntegration | null;
  pinnedName: string | null;
  onHover: (name: string | null) => void;
  onPin: (name: string) => void;
}

export function MCPOrbit({
  active,
  pinnedName,
  onHover,
  onPin,
}: MCPOrbitProps) {
  const reduceMotion = useReducedMotion();

  /* Orbit clock, in seconds. Speed eases to a stop on hover or pin. */
  const time = useMotionValue(0);
  const factor = useRef(1);

  useAnimationFrame((_, delta) => {
    if (reduceMotion) {
      return;
    }

    const target = pinnedName ? 0 : active ? 0.12 : 1;
    factor.current += (target - factor.current) * Math.min(1, delta / 180);
    time.set(time.get() + (delta / 1000) * factor.current);
  });

  /* Pointer tilt */
  const px = useMotionValue(0);
  const py = useMotionValue(0);
  const rotateY = useSpring(useTransform(px, [-0.5, 0.5], [-7, 7]), {
    stiffness: 110,
    damping: 18,
  });
  const rotateX = useSpring(useTransform(py, [-0.5, 0.5], [7, -7]), {
    stiffness: 110,
    damping: 18,
  });

  function handlePointerMove(event: React.PointerEvent<HTMLDivElement>) {
    if (reduceMotion) {
      return;
    }

    const rect = event.currentTarget.getBoundingClientRect();
    px.set((event.clientX - rect.left) / rect.width - 0.5);
    py.set((event.clientY - rect.top) / rect.height - 0.5);
  }

  function handlePointerLeave() {
    px.set(0);
    py.set(0);
  }

  const tint = active?.color;

  return (
    <div className="mx-auto w-full max-w-[46rem] xl:max-w-[52rem]">
      <motion.div
        onPointerMove={handlePointerMove}
        onPointerLeave={handlePointerLeave}
        style={
          reduceMotion
            ? undefined
            : { rotateX, rotateY, transformPerspective: 1200 }
        }
        className="relative aspect-square w-full"
      >
        {/* Rings */}
        <div
          aria-hidden="true"
          className="absolute inset-[8%] rounded-full border border-line/80 transition-colors duration-500"
          style={{ borderColor: tint ? mix(tint, 30) : undefined }}
        />
        <div
          aria-hidden="true"
          className="absolute inset-[22%] rounded-full border border-dashed border-line/70 transition-colors duration-500"
          style={{ borderColor: tint ? mix(tint, 30) : undefined }}
        />
        <div
          aria-hidden="true"
          className="absolute inset-[34%] rounded-full border border-line/50"
        />

        {/* Soft pulses from the centre */}
        {!reduceMotion &&
          [0, 1.6].map((delay) => (
            <motion.span
              key={delay}
              aria-hidden="true"
              className="absolute inset-[34%] rounded-full border border-line-strong"
              initial={{ scale: 0.7, opacity: 0.4 }}
              animate={{ scale: 2.1, opacity: 0 }}
              transition={{
                duration: 3.2,
                delay,
                ease: "easeOut",
                repeat: Infinity,
              }}
            />
          ))}

        <CenterPanel active={active} />

        <ul
          aria-label="Planned MCP integrations"
          className="absolute inset-0 z-20 m-0 list-none p-0"
        >
          {ringOrder.flatMap((ring) => {
            const config = rings[ring];
            const items = mcpIntegrations.filter(
              (integration) => integration.ring === ring,
            );

            return items.map((integration, index) => (
              <OrbitItem
                key={integration.name}
                integration={integration}
                angle={config.offset + (index / items.length) * 360}
                config={config}
                time={time}
                isActive={active?.name === integration.name}
                isDimmed={!!active && active.name !== integration.name}
                onHover={onHover}
                onPin={onPin}
              />
            ));
          })}
        </ul>
      </motion.div>

      <p className="mt-6 text-center font-mono text-[9.5px] uppercase tracking-[0.18em] text-faint">
        Planned integrations
      </p>
    </div>
  );
}
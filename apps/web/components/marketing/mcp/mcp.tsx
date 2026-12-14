"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";

import { cn } from "@/lib/cn";

import { MCPOrbit } from "./mcp-orbit";
import { mcpIntegrations, mix } from "./mcp.constants";

export function MCP() {
  const [hovered, setHovered] = useState<string | null>(null);
  const [pinned, setPinned] = useState<string | null>(null);

  const activeName = hovered ?? pinned;
  const active =
    mcpIntegrations.find((integration) => integration.name === activeName) ??
    null;

  function togglePin(name: string) {
    setPinned((current) => (current === name ? null : name));
  }

  return (
    <section
      id="mcp"
      aria-labelledby="mcp-heading"
      className="relative isolate scroll-mt-24 overflow-hidden border-t border-line bg-background py-24 sm:py-32 lg:py-40"
    >
      {/* Colour wash that follows the highlighted agent */}
      <AnimatePresence>
        {active && (
          <motion.div
            key={active.color}
            aria-hidden="true"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.5 }}
            className="pointer-events-none absolute inset-0 -z-10"
            style={{
              background: `radial-gradient(60% 70% at 72% 50%, ${mix(
                active.color,
                14,
              )}, transparent 70%)`,
            }}
          />
        )}
      </AnimatePresence>

      <div className="mx-auto grid w-full max-w-[110rem] items-center gap-16 px-6 sm:px-10 lg:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)] lg:gap-8 lg:px-14 2xl:px-24">
        <div className="min-w-0 max-w-xl">
          <div className="flex items-center gap-3">
            <span aria-hidden="true" className="h-px w-8 bg-line-strong" />
            <span className="text-[11px] font-semibold uppercase tracking-[0.2em] text-muted">
              MCP · Coming soon
            </span>
          </div>

          <h2
            id="mcp-heading"
            className="mt-7 text-balance text-display-md font-medium leading-[1.04] tracking-[-0.045em] text-foreground"
          >
            Your AI agent.
            <span className="block text-muted">Your next interface.</span>
          </h2>

          <p className="mt-6 max-w-lg text-[15px] leading-[1.85] text-muted sm:text-base">
            ElloraUI is moving closer to your AI-powered workflow. Soon,
            you&apos;ll be able to connect your favorite coding agents and
            build interfaces using ElloraUI components directly from your
            development environment.
          </p>

          {/* Keyboard- and touch-friendly twin of the orbit */}
          <ul
            aria-label="Planned integrations"
            className="mt-9 flex max-w-lg flex-wrap gap-2"
          >
            {mcpIntegrations.map((integration) => {
              const Icon = integration.icon;
              const isActive = active?.name === integration.name;

              return (
                <li key={integration.name}>
                  <button
                    type="button"
                    aria-pressed={pinned === integration.name}
                    onPointerEnter={() => setHovered(integration.name)}
                    onPointerLeave={() => setHovered(null)}
                    onFocus={() => setHovered(integration.name)}
                    onBlur={() => setHovered(null)}
                    onClick={() => togglePin(integration.name)}
                    className={cn(
                      "inline-flex items-center gap-2 rounded-full border px-3 py-1.5 text-[13px] font-medium outline-none transition-colors duration-200 focus-visible:ring-2 focus-visible:ring-foreground/30",
                      isActive
                        ? "text-foreground"
                        : "border-line bg-surface text-muted hover:text-foreground",
                    )}
                    style={
                      isActive
                        ? {
                            borderColor: mix(integration.color, 50),
                            backgroundColor: mix(integration.color, 10),
                          }
                        : undefined
                    }
                  >
                    <Icon
                      aria-hidden="true"
                      focusable="false"
                      className="size-4"
                      style={{ color: integration.color }}
                    />
                    {integration.name}
                  </button>
                </li>
              );
            })}
          </ul>

          <div className="mt-8 inline-flex items-center gap-2.5 rounded-full border border-line bg-surface px-3.5 py-2 text-[13px] font-medium text-muted shadow-xs dark:shadow-none">
            <span
              aria-hidden="true"
              className="size-1.5 animate-pulse rounded-full bg-foreground/60 motion-reduce:animate-none"
            />
            Coming soon
          </div>
        </div>

        <div className="min-w-0">
          <MCPOrbit
            active={active}
            pinnedName={pinned}
            onHover={setHovered}
            onPin={togglePin}
          />
        </div>
      </div>
    </section>
  );
}
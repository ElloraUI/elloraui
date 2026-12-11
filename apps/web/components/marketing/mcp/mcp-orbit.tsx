import type { CSSProperties } from "react";

import { MCPIntegrationIcon } from "./mcp-integration-icon";
import {
  mcpIntegrations,
  type MCPIntegration,
  type MCPRing,
} from "./mcp.constants";

interface RingConfig {
  inset: number;
  duration: number;
  direction: "normal" | "reverse";
  offset: number;
}

const rings: Record<MCPRing, RingConfig> = {
  outer: { inset: 8, duration: 76, direction: "normal", offset: 0 },
  inner: { inset: 22, duration: 52, direction: "reverse", offset: 60 },
};

const ringOrder: MCPRing[] = ["outer", "inner"];

interface OrbitItemProps {
  integration: MCPIntegration;
  angle: number;
  duration: number;
  direction: RingConfig["direction"];
  inset: number;
}

function OrbitItem({
  integration,
  angle,
  duration,
  direction,
  inset,
}: OrbitItemProps) {
  const style = {
    "--mcp-angle": `${angle}deg`,
    "--mcp-duration": `${duration}s`,
    inset: `${inset}%`,
  } as CSSProperties;

  return (
    <li
      className="mcp-orbit-item pointer-events-none absolute"
      data-direction={direction}
      style={style}
    >
      <div className="absolute left-1/2 top-0 -translate-x-1/2 -translate-y-1/2">
        <div
          className="mcp-orbit-counter"
          data-direction={direction}
          style={style}
        >
          <MCPIntegrationIcon integration={integration} />
        </div>
      </div>
    </li>
  );
}

export function MCPOrbit() {
  return (
    <div className="mx-auto w-full max-w-[30rem] sm:max-w-[34rem]">
      <div className="relative aspect-square w-full">
        <div
          aria-hidden="true"
          className="absolute inset-[8%] rounded-full border border-line/80"
        />
        <div
          aria-hidden="true"
          className="absolute inset-[22%] rounded-full border border-dashed border-line/70"
        />

        <div className="absolute inset-0 z-10 flex items-center justify-center">
          <div className="pointer-events-none flex w-[38%] max-w-[8.5rem] flex-col items-center text-center sm:w-auto sm:max-w-[10rem]">
            <p className="text-balance text-[13px] font-medium leading-[1.35] tracking-tight text-foreground sm:text-[15px]">
              Built for your AI workflow
            </p>
            <p className="mt-2 text-[10.5px] leading-[1.5] text-muted sm:text-[11.5px]">
              One interface. Multiple agents.
            </p>
          </div>
        </div>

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
                duration={config.duration}
                direction={config.direction}
                inset={config.inset}
              />
            ));
          })}
        </ul>
      </div>

      <p className="mt-4 text-center font-mono text-[9.5px] uppercase tracking-[0.18em] text-faint">
        Planned integrations
      </p>
    </div>
  );
}

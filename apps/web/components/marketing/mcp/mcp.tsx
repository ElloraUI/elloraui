import { Container, Section } from "@/components/layout";

import { MCPOrbit } from "./mcp-orbit";

export function MCP() {
  return (
    <Section
      id="mcp"
      spacing="lg"
      aria-labelledby="mcp-heading"
      className="scroll-mt-24 overflow-x-clip border-t border-line"
    >
      <Container size="xl">
        <div className="grid items-center gap-16 lg:grid-cols-[0.92fr_1.08fr] lg:gap-12 xl:gap-20">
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

            <div className="mt-9 inline-flex items-center gap-2.5 rounded-full border border-line bg-surface px-3.5 py-2 text-[13px] font-medium text-muted shadow-xs dark:shadow-none">
              <span
                aria-hidden="true"
                className="size-1.5 rounded-full bg-foreground/60"
              />
              Coming soon
            </div>
          </div>

          <div className="min-w-0">
            <MCPOrbit />
          </div>
        </div>
      </Container>
    </Section>
  );
}

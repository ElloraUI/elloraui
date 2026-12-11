import { cn } from "@/lib/cn";

import type { MCPIntegration } from "./mcp.constants";

interface MCPIntegrationIconProps {
  integration: MCPIntegration;
}

export function MCPIntegrationIcon({ integration }: MCPIntegrationIconProps) {
  const Icon = integration.icon;

  return (
    <div
      role="img"
      aria-label={`${integration.name} — planned MCP integration`}
      className={cn(
        "pointer-events-auto flex size-9 items-center justify-center rounded-full border transition-[transform,border-color,background-color,color] duration-300 hover:scale-[1.06] motion-reduce:transition-none motion-reduce:hover:scale-100 sm:size-12 lg:size-14",
        "shadow-[0_10px_24px_-20px_rgba(10,10,11,0.6)] dark:shadow-none",
        integration.inverted
          ? "border-foreground bg-foreground text-background"
          : "border-line bg-surface text-foreground hover:border-line-strong",
      )}
    >
      <Icon
        aria-hidden="true"
        focusable="false"
        className="size-4 sm:size-5 lg:size-6"
      />
    </div>
  );
}

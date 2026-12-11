import type { ComponentProps, ComponentType } from "react";

import {
  SiClaude,
  SiCursor,
  SiGithubcopilot,
  SiGooglegemini,
  SiWarp,
  SiWindsurf,
} from "@icons-pack/react-simple-icons";

import { OpenAIIcon, VisualStudioCodeIcon } from "./mcp-icons";

type MCPIcon = ComponentType<ComponentProps<typeof SiClaude>>;

export type MCPRing = "outer" | "inner";

export interface MCPIntegration {
  name: string;
  icon: MCPIcon;
  ring: MCPRing;
  inverted?: boolean;
}

/**
 * Illustrative ecosystem preview. `ring` controls the orbital path; the orbit
 * distributes each ring evenly so adding or removing an entry stays balanced.
 */
export const mcpIntegrations: MCPIntegration[] = [
  {
    name: "Claude Code",
    icon: SiClaude,
    ring: "outer",
  },
  {
    name: "Cursor",
    icon: SiCursor,
    ring: "outer",
    inverted: true,
  },
  {
    name: "OpenAI Codex",
    icon: OpenAIIcon,
    ring: "outer",
  },
  {
    name: "Visual Studio Code",
    icon: VisualStudioCodeIcon,
    ring: "outer",
    inverted: true,
  },
  {
    name: "GitHub Copilot",
    icon: SiGithubcopilot,
    ring: "outer",
  },
  {
    name: "Google Gemini",
    icon: SiGooglegemini,
    ring: "inner",
    inverted: true,
  },
  {
    name: "Windsurf",
    icon: SiWindsurf,
    ring: "inner",
  },
  {
    name: "Warp",
    icon: SiWarp,
    ring: "inner",
  },
];

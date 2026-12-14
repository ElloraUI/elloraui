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
  /** Short descriptor shown when the integration is highlighted. */
  kind: string;
  icon: MCPIcon;
  ring: MCPRing;
  /**
   * Brand colour. Any valid CSS colour. Near-black brand marks use the theme
   * foreground so they stay visible in dark mode.
   */
  color: string;
}

const NEUTRAL = "var(--foreground, #737373)";

/** Mix a colour with transparency, e.g. for glows and tinted borders. */
export const mix = (color: string, percent: number) =>
  `color-mix(in srgb, ${color} ${percent}%, transparent)`;

/**
 * Illustrative ecosystem preview. `ring` controls the orbital path; the orbit
 * distributes each ring evenly so adding or removing an entry stays balanced.
 * Colours approximate each brand; check them against the brand guidelines.
 */
export const mcpIntegrations: MCPIntegration[] = [
  { name: "Claude Code", kind: "Terminal agent", icon: SiClaude, ring: "outer", color: "#D97757" },
  { name: "Cursor", kind: "AI editor", icon: SiCursor, ring: "outer", color: NEUTRAL },
  { name: "OpenAI Codex", kind: "Coding agent", icon: OpenAIIcon, ring: "outer", color: "#10A37F" },
  { name: "Visual Studio Code", kind: "Code editor", icon: VisualStudioCodeIcon, ring: "outer", color: "#007ACC" },
  { name: "GitHub Copilot", kind: "Editor agent", icon: SiGithubcopilot, ring: "outer", color: "#8534F3" },
  { name: "Google Gemini", kind: "AI assistant", icon: SiGooglegemini, ring: "inner", color: "#4285F4" },
  { name: "Windsurf", kind: "AI editor", icon: SiWindsurf, ring: "inner", color: "#14B8A6" },
  { name: "Warp", kind: "Agentic terminal", icon: SiWarp, ring: "inner", color: "#01A4FF" },
];
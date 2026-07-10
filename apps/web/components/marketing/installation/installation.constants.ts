import type {
  InstallationFeature,
  TerminalLine,
} from "./installation.types";

export const installationFeatures: InstallationFeature[] = [
  {
    title: "Copy & Paste",
    description:
      "Install production-ready components directly into your application.",
  },
  {
    title: "TypeScript First",
    description:
      "Built with strict typing for an excellent developer experience.",
  },
  {
    title: "Tailwind CSS v4",
    description:
      "Designed specifically for the latest Tailwind ecosystem.",
  },
  {
    title: "Accessible",
    description:
      "Keyboard navigation and accessibility are built in from day one.",
  },
];

export const terminalLines: TerminalLine[] = [
  {
    type: "command",
    value: "pnpm dlx ellora add button",
  },
  {
    type: "info",
    value: "Resolving registry...",
  },
  {
    type: "info",
    value: "Installing dependencies...",
  },
  {
    type: "info",
    value: "Updating Tailwind configuration...",
  },
  {
    type: "success",
    value: "Button installed successfully.",
  },
];
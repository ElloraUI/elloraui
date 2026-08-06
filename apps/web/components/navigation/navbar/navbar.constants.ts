import type { NavbarItem, SearchItem } from "./navbar.types";

export const navbarItems: NavbarItem[] = [
  {
    label: "Components",
    href: "/#components",
  },
  {
    label: "Templates",
    href: "/#templates",
  },
  {
    label: "Showcase",
    href: "/#showcase",
  },
  {
    label: "Docs",
    href: "/docs",
  },
  {
    label: "Blog",
    href: "/blog",
  },
];

export const searchItems: SearchItem[] = [
  {
    title: "Introduction",
    href: "/docs/getting-started/introduction",
    group: "Getting started",
    keywords: "overview philosophy what is elloraui",
  },
  {
    title: "Installation",
    href: "/docs/getting-started/installation",
    group: "Getting started",
    keywords: "setup install pnpm npm yarn bun",
  },
  {
    title: "CLI",
    href: "/docs/getting-started/cli",
    group: "Getting started",
    keywords: "ellora add init command line",
  },
  {
    title: "Button",
    href: "/docs/components/button",
    group: "Components",
    keywords: "button action cta variants",
  },
  {
    title: "Card",
    href: "/docs/components/card",
    group: "Components",
    keywords: "card container surface",
  },
  {
    title: "Input",
    href: "/docs/components/input",
    group: "Components",
    keywords: "input field form text",
  },
  {
    title: "Theming",
    href: "/docs/guides/theming",
    group: "Guides",
    keywords: "theme tokens css design system",
  },
  {
    title: "Dark mode",
    href: "/docs/guides/dark-mode",
    group: "Guides",
    keywords: "theme dark light toggle",
  },
  {
    title: "Animations",
    href: "/docs/guides/animations",
    group: "Guides",
    keywords: "motion transition framer",
  },
  {
    title: "Dashboard",
    href: "/docs/templates/dashboard",
    group: "Templates",
    keywords: "dashboard starter layout analytics",
  },
];

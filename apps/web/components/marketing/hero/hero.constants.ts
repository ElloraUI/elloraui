// components/marketing/hero/hero.constants.ts

import type { HeroContent } from "./hero.types";

export const heroContent: HeroContent = {
  badge: {
    text: "Open Source • MIT Licensed",
    href: "/docs",
  },

  heading: {
    title: "Build interfaces that feel handcrafted.",
    highlighted: "handcrafted.",
  },

  description:
    "Beautiful React components, templates, and blocks designed for developers who care about quality, performance, and great user experience.",

  actions: [
    {
      label: "Browse Components",
      href: "/components",
      variant: "primary",
    },
    {
      label: "Documentation",
      href: "/docs",
      variant: "secondary",
    },
  ],

  stats: [
    {
      value: "100%",
      label: "Open Source",
    },
    {
      value: "React",
      label: "Built For",
    },
    {
      value: "TypeScript",
      label: "Fully Typed",
    },
    {
      value: "Copy & Paste",
      label: "Developer Experience",
    },
  ],
};
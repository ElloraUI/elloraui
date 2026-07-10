import type { DocsNavGroup } from "@/components/docs";

export const docsNavigation: DocsNavGroup[] = [
  {
    title: "Getting Started",
    items: [
      {
        title: "Introduction",
        href: "/docs",
      },
      {
        title: "Installation",
        href: "/docs/installation",
      },
      {
        title: "CLI",
        href: "/docs/cli",
      },
    ],
  },

  {
    title: "Components",
    items: [
      {
        title: "Button",
        href: "/docs/components/button",
      },
      {
        title: "Input",
        href: "/docs/components/input",
      },
      {
        title: "Card",
        href: "/docs/components/card",
      },
    ],
  },

  {
    title: "Templates",
    items: [
      {
        title: "Dashboard",
        href: "/docs/templates/dashboard",
      },
    ],
  },
];
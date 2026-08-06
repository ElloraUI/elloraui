import type { SidebarGroup } from "@/lib/sidebar";

export const docsNavigation: SidebarGroup[] = [
  {
    title: "Getting Started",
    items: [
      {
        title: "Introduction",
        href: "/docs/getting-started/introduction",
      },
      {
        title: "Installation",
        href: "/docs/getting-started/installation",
      },
      {
        title: "CLI",
        href: "/docs/getting-started/cli",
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
        title: "Card",
        href: "/docs/components/card",
      },
      {
        title: "Input",
        href: "/docs/components/input",
      },
    ],
  },
  {
    title: "Guides",
    items: [
      {
        title: "Theming",
        href: "/docs/guides/theming",
      },
      {
        title: "Dark Mode",
        href: "/docs/guides/dark-mode",
      },
      {
        title: "Animations",
        href: "/docs/guides/animations",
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
      {
        title: "SaaS",
        href: "/docs/templates/saas",
      },
    ],
  },
];
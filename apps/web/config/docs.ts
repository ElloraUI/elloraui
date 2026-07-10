import type { LucideIcon } from "lucide-react";

export interface DocsNavigationItem {
  title: string;

  href: string;

  icon?: LucideIcon;
  badge?: string;

  disabled?: boolean;

  external?: boolean;

  comingSoon?: boolean;

  children?: DocsNavigationItem[];
}

export interface DocsNavigationGroup {
  title: string;
  items: DocsNavigationItem[];
}

export const docsNavigation: DocsNavigationGroup[] = [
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
        title: "Card",
        href: "/docs/components/card",
      },
      {
        title: "Input",
        href: "/docs/components/input",
      },
    ],
  },
];
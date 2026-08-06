import type { FooterSection } from "./footer.types";

export const footerSections: FooterSection[] = [
  {
    title: "Product",
    links: [
      {
        title: "Components",
        href: "/#components",
      },
      {
        title: "Templates",
        href: "/#templates",
      },
      {
        title: "Showcase",
        href: "/#showcase",
      },
      {
        title: "CLI",
        href: "/docs/getting-started/cli",
      },
    ],
  },

  {
    title: "Documentation",
    links: [
      {
        title: "Introduction",
        href: "/docs/getting-started/introduction",
      },
      {
        title: "Installation",
        href: "/docs/getting-started/installation",
      },
      {
        title: "Components",
        href: "/docs",
      },
      {
        title: "Guides",
        href: "/docs/guides/theming",
      },
    ],
  },

  {
    title: "Resources",
    links: [
      {
        title: "Blog",
        href: "/blog",
      },
      {
        title: "Changelog",
        href: "/changelog",
      },
      {
        title: "Roadmap",
        href: "/roadmap",
      },
    ],
  },

  {
    title: "Community",
    links: [
      {
        title: "X",
        href: "https://x.com/shivamx64",
        external: true,
      },
      {
        title: "Discord",
        href: "#",
        soon: true,
      },
    ],
  },

  {
    title: "Legal",
    links: [
      {
        title: "Privacy",
        href: "#",
        soon: true,
      },
      {
        title: "Terms",
        href: "#",
        soon: true,
      },
    ],
  },
];

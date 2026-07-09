import type { FooterSection } from "./footer.types";

export const footerSections: FooterSection[] = [
  {
    title: "Product",
    links: [
      {
        title: "Components",
        href: "/docs/components",
      },
      {
        title: "Templates",
        href: "/docs/templates",
      },
      {
        title: "Showcase",
        href: "/showcase",
      },
      {
        title: "Docs",
        href: "/docs",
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
        href: "#",
      },
    ],
  },

  {
    title: "Community",
    links: [
      {
        title: "GitHub",
        href: "https://github.com/shivamx64/ElloraUI",
        external: true,
      },
      {
        title: "X",
        href: "https://x.com/shivamx64",
        external: true,
      },
    ],
  },
];
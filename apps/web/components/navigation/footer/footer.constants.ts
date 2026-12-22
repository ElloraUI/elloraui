import type { FooterSection } from "./footer.types";

export const footerSections: FooterSection[] = [
  {
    title: "Product",
    links: [
      { title: "Components", href: "/components" },
      { title: "Templates", href: "/templates" },
      { title: "Blocks", href: "/blocks" },
      { title: "Resources", href: "/resources" },
      { title: "Roadmap", href: "/roadmap" },
      { title: "Release notes", href: "/changelog" },
    ],
  },
  {
    title: "Documentation",
    links: [
      { title: "Introduction", href: "/docs/getting-started/introduction" },
      { title: "Installation", href: "/docs/getting-started/installation" },
      { title: "CLI", href: "/docs/getting-started/cli" },
      { title: "Theming", href: "/docs/guides/theming" },
      { title: "Button reference", href: "/components/button" },
    ],
  },
  {
    title: "Community",
    links: [
      {
        title: "GitHub",
        href: "https://github.com/shivamx64/elloraui",
        external: true,
      },
      {
        title: "Contributing",
        href: "https://github.com/shivamx64/elloraui/blob/main/CONTRIBUTING.md",
        external: true,
      },
      {
        title: "Issues",
        href: "https://github.com/shivamx64/elloraui/issues",
        external: true,
      },
      {
        title: "X / Twitter",
        href: "https://x.com/shivamx64",
        external: true,
      },
    ],
  },
  {
    title: "Legal",
    links: [
      {
        title: "MIT License",
        href: "https://github.com/shivamx64/elloraui/blob/main/LICENSE",
        external: true,
      },
    ],
  },
];

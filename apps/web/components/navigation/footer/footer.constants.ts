import type { FooterSection } from "./footer.types";

export const footerSections: FooterSection[] = [
  {
    title: "Product",
    links: [
      { title: "Components", href: "/components" },
      { title: "Templates", href: "/docs/templates/dashboard" },
      { title: "Roadmap", href: "/roadmap" },
      { title: "Changelog", href: "/changelog" },
    ],
  },
  {
    title: "Documentation",
    links: [
      { title: "Introduction", href: "/docs/getting-started/introduction" },
      { title: "Installation", href: "/docs/getting-started/installation" },
      { title: "CLI", href: "/docs/getting-started/cli" },
      { title: "Guides", href: "/docs/guides/theming" },
    ],
  },
  {
    title: "Community",
    links: [
      { title: "GitHub", href: "https://github.com/shivamx64/elloraui", external: true },
      { title: "X / Twitter", href: "https://x.com/shivamx64", external: true },
      { title: "Discord", href: "#", soon: true },
    ],
  },
  {
    title: "Legal",
    links: [
      { title: "Privacy", href: "#", soon: true },
      { title: "Terms", href: "#", soon: true },
    ],
  },
];
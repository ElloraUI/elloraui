export const siteConfig = {
  /** Human-readable product name. */
  name: "ElloraUI",

  shortName: "Ellora",

  description:
    "Production-ready React components for modern interfaces. Typed, accessible and copied into your codebase as code you own.",

  url: "https://elloraui.com",

  ogImage: "/images/og/og-image.png",

  creator: "Shivam Jha",

  keywords: [
    "React",
    "Next.js",
    "TypeScript",
    "Tailwind CSS",
    "UI Library",
    "Components",
    "Accessibility",
    "Registry",
    "CLI",
  ],

  links: {
    github: "https://github.com/shivamx64/elloraui",
    twitter: "https://x.com/shivamx64",
    npm: "",
    discord: "",
    docs: "/docs",
    components: "/components",
  },
} as const;

export type SiteConfig = typeof siteConfig;
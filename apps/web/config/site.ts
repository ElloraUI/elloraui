// apps/web/config/site.ts

export const siteConfig = {
  name: "ElloraUI",

  shortName: "Ellora",

  description:
    "Beautiful, production-ready React components and templates for modern web applications.",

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
    "Templates",
    "CLI",
    "Registry",
  ],

  links: {
    discord: "",
    twitter: "https://x.com/shivamx64",
    npm: "",
    docs: "/docs",
    showcase: "/#showcase",
  },
} as const;

export type SiteConfig = typeof siteConfig;
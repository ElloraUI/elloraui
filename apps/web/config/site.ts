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
    "Open Source",
    "Components",
    "Templates",
  ],

  links: {
    github: "https://github.com/shivamx64/ElloraUI",
    discord: "",
    twitter: "",
    npm: "",
    docs: "/docs",
    showcase: "/showcase",
  },
} as const;

export type SiteConfig = typeof siteConfig;
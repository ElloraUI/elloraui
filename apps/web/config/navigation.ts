// apps/web/config/navigation.ts

export interface NavigationItem {
  title: string;
  href: string;
  external?: boolean;
}

export const navigation = {
  main: [
    {
      title: "Docs",
      href: "/docs",
    },
    {
      title: "Components",
      href: "/components",
    },
    {
      title: "Templates",
      href: "/templates",
    },
    {
      title: "Showcase",
      href: "/showcase",
    },
    {
      title: "Blog",
      href: "/blog",
    },
  ],

  footer: [
    {
      title: "GitHub",
      href: "https://github.com/shivamx64/ElloraUI",
      external: true,
    },
  ],
} satisfies {
  main: NavigationItem[];
  footer: NavigationItem[];
};
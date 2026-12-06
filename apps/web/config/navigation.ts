// apps/web/config/navigation.ts

export interface NavigationItem {
  title: string;
  href: string;
  external?: boolean;
}

export const navigation = {
  main: [
    {
      title: "Components",
      href: "/components",
    },
    {
      title: "Templates",
      href: "/templates",
    },
    {
      title: "Blocks",
      href: "/blocks",
    },
    {
      title: "Docs",
      href: "/docs",
    },
    {
      title: "Roadmap",
      href: "/roadmap",
    },
  ],

  footer: [],
} satisfies {
  main: NavigationItem[];
  footer: NavigationItem[];
};

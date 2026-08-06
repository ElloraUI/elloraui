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
      title: "Docs",
      href: "/docs",
    },
    {
      title: "Blog",
      href: "/blog",
    },
  ],

  footer: [],
} satisfies {
  main: NavigationItem[];
  footer: NavigationItem[];
};

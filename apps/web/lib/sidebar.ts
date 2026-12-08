export interface SidebarItem {
  title: string;
  href: string;
  /** Optional "New" marker for recently shipped pages. */
  badge?: "New";
}

export interface SidebarGroup {
  title: string;
  items: SidebarItem[];
}

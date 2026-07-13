import { getTree } from "@/lib/source";
export interface SidebarItem {
  title: string;
  href: string;
}
export interface SidebarGroup {
  title: string;
  items: SidebarItem[];
}
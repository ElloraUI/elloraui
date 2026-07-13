import { getTree } from "@/lib/source";

export interface SidebarNode {
  title: string;
  url?: string;
  children?: SidebarNode[];
}

function transform(node: any): SidebarNode[] {
  if (!node?.children) return [];

  return node.children.map((child: any) => ({
    title: child.name,
    url: child.url,
    children: transform(child),
  }));
}

export function getSidebarTree(): SidebarNode[] {
  return transform(getTree());
}
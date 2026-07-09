import type { LucideIcon } from "lucide-react";

export interface NavbarItem {
    title: string;
    href: string;
    external?: boolean;
}

export interface NavbarAction {
    label: string;
    href: string;
    icon: LucideIcon;
    external?: boolean;
}
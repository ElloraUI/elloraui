// import {Github} from "lucide-react";
import { ArrowUpRight } from "lucide-react";

import {navigation} from "@/config/navigation";
import {siteConfig} from "@/config/site";

import type {NavbarAction, NavbarItem} from "./navbar.types";

export const navbarItems: NavbarItem[] = navigation.main;

export const navbarActions: NavbarAction[] = [
    {
        label: "Github",
        href: siteConfig.links.github,
        icon: ArrowUpRight,
        external: true,
    }
]
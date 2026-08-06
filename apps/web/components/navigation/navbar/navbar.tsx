"use client";

import { motion, useMotionValueEvent, useScroll } from "framer-motion";
import { useState } from "react";

import { Container } from "@/components/layout";

import { MOTION } from "@/lib/motion";

import { cn } from "@/lib/cn";

import { NavbarActions } from "./navbar-actions";
import { NavbarBrand } from "./navbar-brand";
import { NavbarLinks } from "./navbar-links";
import { NavbarMobile } from "./navbar-mobile";
import { NavbarSearch } from "./navbar-search";
import { NavbarThemeToggle } from "./navbar-theme-toggle";

export function Navbar() {
  const { scrollY } = useScroll();
  const [scrolled, setScrolled] = useState(false);

  useMotionValueEvent(scrollY, "change", (latest) => {
    setScrolled(latest > 12);
  });

  return (
    <motion.header
      initial={{ opacity: 0, y: -14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6, ease: MOTION.ease }}
      className={cn(
        "sticky top-0 z-50 border-b transition-[border-color,background-color,box-shadow] duration-300",
        scrolled
          ? "border-neutral-200/80 bg-white/80 shadow-[0_1px_16px_rgba(0,0,0,0.05)] backdrop-blur-xl"
          : "border-transparent bg-transparent"
      )}
    >
      <Container size="xl">
        <div className="flex h-16 items-center justify-between gap-4">
          <NavbarBrand />

          <NavbarLinks />

          <div className="flex items-center gap-2.5">
            <div className="flex items-center gap-2.5 lg:hidden">
              <NavbarSearch />

              <NavbarThemeToggle />
            </div>

            <NavbarActions />

            <NavbarMobile />
          </div>
        </div>
      </Container>
    </motion.header>
  );
}
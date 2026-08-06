"use client";

import { motion } from "framer-motion";

import { Container } from "@/components/layout";

import { NavbarActions } from "./navbar-actions";
import { NavbarBrand } from "./navbar-brand";
import { NavbarLinks } from "./navbar-links";
import { NavbarMobile } from "./navbar-mobile";

export function Navbar() {
  return (
    <motion.header
      initial={{ opacity: 0, y: -16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{
        duration: 0.6,
        ease: [0.21, 0.47, 0.32, 0.98],
      }}
      className="sticky top-0 z-50 border-b border-black/5 bg-white/80 backdrop-blur-xl"
    >
      <Container>
        <div className="flex h-[72px] items-center justify-between">
          <NavbarBrand />

          <NavbarLinks />

          <div className="flex items-center gap-2">
            <NavbarActions />
            <NavbarMobile />
          </div>
        </div>
      </Container>
    </motion.header>
  );
}
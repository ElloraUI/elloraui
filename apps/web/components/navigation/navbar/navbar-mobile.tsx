"use client";

import { AnimatePresence, motion } from "framer-motion";
import { Menu, X } from "lucide-react";
import { useState } from "react";

import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/cn";

import { navbarItems } from "./navbar.constants";

export function NavbarMobile() {
  const [open, setOpen] = useState(false);

  return (
    <div className="lg:hidden">
      <button
        type="button"
        aria-label={open ? "Close navigation menu" : "Open navigation menu"}
        aria-expanded={open}
        onClick={() => setOpen((current) => !current)}
        className="flex h-10 w-10 items-center justify-center rounded-xl border border-neutral-200 bg-white text-neutral-700"
      >
        {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.2 }}
            className="absolute inset-x-0 top-full border-b border-neutral-200 bg-white px-6 pb-6 pt-2 shadow-sm"
          >
            <nav className="flex flex-col" aria-label="Mobile">
              {navbarItems.map((item, index) => (
                <motion.a
                  key={item.href}
                  href={item.href}
                  onClick={() => setOpen(false)}
                  initial={{ opacity: 0, y: -4 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.03 * index, duration: 0.2 }}
                  className="border-b border-neutral-100 py-3.5 text-[15px] font-medium text-neutral-700"
                >
                  {item.label}
                </motion.a>
              ))}
            </nav>

            <div className="mt-5 flex items-center gap-3">
              <a
                href="/docs/getting-started/installation"
                onClick={() => setOpen(false)}
                className={cn(
                  buttonVariants({ variant: "primary", size: "md" }),
                  "flex-1"
                )}
              >
                Get started
              </a>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
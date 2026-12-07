"use client";

import { useState } from "react";

import { ArrowRight, X } from "lucide-react";
import Link from "next/link";

import { Container } from "@/components/layout";

import { announcement } from "@/config/announcement";

export function Announcement() {
  const [visible, setVisible] = useState(true);

  if (!announcement.enabled || !visible) {
    return null;
  }

  return (
    <div className="border-b border-indigo-500/30 bg-gradient-to-r from-indigo-600 via-blue-600 to-indigo-600 text-white">
      <Container size="xl">
        <div className="relative flex min-h-9 flex-wrap items-center justify-center gap-x-2 gap-y-1 py-1.5 pr-9 text-center text-[12px] sm:text-[13px]">
          <span className="relative flex size-1.5 shrink-0" aria-hidden="true">
            <span className="absolute inline-flex size-full animate-ping rounded-full bg-success opacity-60" />
            <span className="relative inline-flex size-1.5 rounded-full bg-success" />
          </span>

          <span className="text-white/90">
            <span className="hidden sm:inline">{announcement.message}</span>
            <span className="sm:hidden">{announcement.compactMessage}</span>
          </span>

          <Link
            href={announcement.href}
            className="group inline-flex items-center gap-1 font-semibold text-white underline-offset-4 transition-opacity hover:opacity-80 hover:underline"
          >
            {announcement.linkLabel}
            <ArrowRight className="size-3.5 transition-transform duration-200 group-hover:translate-x-0.5" />
          </Link>

          {announcement.dismissible && (
            <button
              type="button"
              onClick={() => setVisible(false)}
              aria-label="Dismiss announcement"
              className="absolute right-0 top-1/2 flex size-7 -translate-y-1/2 items-center justify-center rounded-md text-white/60 transition-colors hover:bg-white/10 hover:text-white"
            >
              <X className="size-3.5" />
            </button>
          )}
        </div>
      </Container>
    </div>
  );
}

"use client";

import { useSyncExternalStore } from "react";

import { ArrowRight, X } from "lucide-react";
import Link from "next/link";

import { Container } from "@/components/layout";

import {
  announcement,
  announcementStorageKey,
} from "@/config/announcement";

const DISMISS_EVENT = "ellora:announcement-dismissed";
const DISMISSED_VALUE = "dismissed";

// Fallback for private modes where localStorage throws. It keeps dismissal
// working for the current page session even when persistence is unavailable.
let dismissedThisSession = false;

function subscribe(onStoreChange: () => void) {
  window.addEventListener("storage", onStoreChange);
  window.addEventListener(DISMISS_EVENT, onStoreChange);

  return () => {
    window.removeEventListener("storage", onStoreChange);
    window.removeEventListener(DISMISS_EVENT, onStoreChange);
  };
}

function getSnapshot(): boolean {
  if (dismissedThisSession) return true;

  try {
    return (
      window.localStorage.getItem(announcementStorageKey) === DISMISSED_VALUE
    );
  } catch {
    return false;
  }
}

// The server has no access to storage, so it always renders the announcement.
// The bootstrap script in the root layout hides a dismissed bar before paint.
function getServerSnapshot(): boolean {
  return false;
}

function dismissAnnouncement() {
  dismissedThisSession = true;

  try {
    window.localStorage.setItem(announcementStorageKey, DISMISSED_VALUE);
  } catch {
    // Storage can be unavailable in private modes. Session dismissal still works.
  }

  document.documentElement.dataset.announcementDismissed = "true";
  window.dispatchEvent(new Event(DISMISS_EVENT));
}

export function Announcement() {
  const dismissed = useSyncExternalStore(
    subscribe,
    getSnapshot,
    getServerSnapshot,
  );

  if (!announcement.enabled || dismissed) {
    return null;
  }

  return (
    <aside
      aria-label="Announcement"
      data-announcement
      className="border-b border-indigo-950/30 bg-gradient-to-r from-blue-600 via-indigo-600 to-blue-700 dark:from-blue-700 dark:via-indigo-700 dark:to-blue-800"
    >
      <Container size="xl">
        <div className="flex min-h-8 items-center gap-1.5">
          <div className="flex min-w-0 flex-1 flex-wrap items-center justify-center gap-x-1.5 gap-y-0.5 text-center sm:gap-x-2.5">
            <span className="inline-flex shrink-0 items-center gap-1 rounded-full border border-white/20 bg-white/10 px-1.5 py-0.5 font-mono text-[9px] font-medium uppercase tracking-[0.14em] text-white sm:gap-1.5 sm:px-2 sm:text-[9.5px]">
              <span
                aria-hidden="true"
                className="size-1 rounded-full bg-indigo-200"
              />
              {announcement.badge}
            </span>

            <p className="text-[10.5px] leading-4 text-indigo-100 sm:text-[11px]">
              <span className="hidden sm:inline">
                <span className="font-medium text-white">
                  {announcement.message}
                </span>{" "}
                <span className="hidden lg:inline">
                  {announcement.detail}
                </span>
              </span>

              <span className="sm:hidden">{announcement.compactMessage}</span>
            </p>

            <Link
              href={announcement.href}
              aria-label={announcement.linkLabel}
              className="group inline-flex min-h-6 items-center gap-1 rounded-full bg-white px-2 text-[10px] font-medium text-blue-700 transition-colors duration-200 hover:bg-blue-50 focus-visible:outline-white sm:min-h-7 sm:px-2.5 sm:text-[11px]"
            >
              <span className="sm:hidden">{announcement.compactLinkLabel}</span>
              <span className="hidden sm:inline">{announcement.linkLabel}</span>

              <ArrowRight
                aria-hidden="true"
                className="size-3 transition-transform duration-200 motion-reduce:transform-none group-hover:translate-x-0.5"
              />
            </Link>
          </div>

          {announcement.dismissible && (
            <button
              type="button"
              onClick={dismissAnnouncement}
              aria-label="Dismiss announcement"
              className="flex size-8 shrink-0 items-center justify-center rounded-md text-indigo-100 transition-colors duration-200 hover:bg-white/10 hover:text-white focus-visible:outline-white"
            >
              <X aria-hidden="true" className="size-3.5" />
            </button>
          )}
        </div>
      </Container>
    </aside>
  );
}

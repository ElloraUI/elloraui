export interface AnnouncementConfig {
  /**
   * Version the announcement when the copy changes. The id is part of the
   * dismissal key, so a new announcement is shown to people who dismissed the
   * previous one.
   */
  id: string;
  /** Set to false to remove the bar from the whole site. */
  enabled: boolean;
  /** Small label that marks the announcement as an upcoming release. */
  badge: string;
  /** Full announcement copy, shown from the `sm` breakpoint up. */
  message: string;
  /** Supporting copy, shown on large screens. */
  detail: string;
  /** Shorter copy for small screens. */
  compactMessage: string;
  linkLabel: string;
  /** Shorter link label for small screens; the accessible name stays full. */
  compactLinkLabel: string;
  href: string;
  dismissible: boolean;
}

export const announcement = {
  id: "hero-blocks-v0-3-0",
  enabled: true,
  badge: "v0.3.0",
  message: "Hero blocks are here — four animated openings.",
  detail:
    "Arch, beams, dot field and aurora. Real source, light and dark, reduced motion included.",
  compactMessage: "v0.3.0 — Hero blocks are here.",
  linkLabel: "Explore blocks",
  compactLinkLabel: "Explore",
  href: "/blocks",
  dismissible: true,
} satisfies AnnouncementConfig;

/** Dismissal is scoped to one announcement, not the whole site. */
export const announcementStorageKey = `ellora:announcement:${announcement.id}`;

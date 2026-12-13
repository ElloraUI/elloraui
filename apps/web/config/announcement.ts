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
  id: "cards-v0-2-0",
  enabled: true,
  badge: "v0.2.0",
  message: "Cards are here — nine new surfaces for ElloraUI.",
  detail:
    "Tilt, spotlight, image, feature, glass, profile, stats and product cards.",
  compactMessage: "v0.2.0 — Cards are here.",
  linkLabel: "Explore cards",
  compactLinkLabel: "Explore",
  href: "/components#category-cards",
  dismissible: true,
} satisfies AnnouncementConfig;

/** Dismissal is scoped to one announcement, not the whole site. */
export const announcementStorageKey = `ellora:announcement:${announcement.id}`;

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
  id: "pro-components-2026",
  enabled: true,
  badge: "Pro",
  message: "Introducing ElloraUI Pro Components.",
  detail: "Premium components are coming soon.",
  compactMessage: "Pro Components coming soon.",
  linkLabel: "Explore what's coming",
  compactLinkLabel: "Explore",
  href: "/roadmap",
  dismissible: true,
} satisfies AnnouncementConfig;

/** Dismissal is scoped to one announcement, not the whole site. */
export const announcementStorageKey = `ellora:announcement:${announcement.id}`;

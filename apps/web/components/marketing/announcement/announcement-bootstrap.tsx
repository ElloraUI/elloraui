import {
  announcement,
  announcementStorageKey,
} from "@/config/announcement";

/**
 * Runs before the page paints. Returning visitors who dismissed this
 * announcement never see it flash in while React hydrates.
 */
export function AnnouncementBootstrap() {
  if (!announcement.enabled) {
    return null;
  }

  const script = `try{if(localStorage.getItem(${JSON.stringify(
    announcementStorageKey,
  )})==="dismissed"){document.documentElement.dataset.announcementDismissed="true"}}catch(e){}`;

  return <script dangerouslySetInnerHTML={{ __html: script }} />;
}

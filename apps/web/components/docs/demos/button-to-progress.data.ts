export interface ProgressJobFixture {
  label: string;
  progressLabel: string;
  completeLabel: string;
  duration: number;
  resetDelay: number;
  startAnnouncement: string;
  completeAnnouncement: string;
}

/** Timed export job used in the ButtonToProgress demo. */
export const reportExportJob: ProgressJobFixture = {
  label: "Export report",
  progressLabel: "Exporting report",
  completeLabel: "Report exported",
  duration: 2400,
  resetDelay: 1800,
  startAnnouncement: "Export started",
  completeAnnouncement: "Report exported",
};

/** Timed usage sync job used as the secondary variant in the demo. */
export const usageSyncJob: ProgressJobFixture = {
  label: "Sync usage",
  progressLabel: "Syncing usage",
  completeLabel: "Usage synced",
  duration: 1800,
  resetDelay: 1600,
  startAnnouncement: "Usage sync started",
  completeAnnouncement: "Usage synced",
};

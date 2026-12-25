import type { ToastPosition } from "@elloraui/ui";

export interface ToastCopyFixture {
  title: string;
  description: string;
}

export const toastMessages = {
  saved: {
    title: "Filters saved",
    description: "This view will be waiting next time you open Activity.",
  },
  deleted: {
    title: "Draft deleted",
    description: "“Q4 pricing notes” moved to trash.",
  },
  restored: {
    title: "Draft restored",
    description: "“Q4 pricing notes” is back in your drafts.",
  },
  publish: {
    loading: {
      title: "Publishing release 2.4.0",
      description: "Uploading assets and warming edge caches.",
    },
    success: {
      title: "Release 2.4.0 is live",
      description: "1,284 edge nodes updated in 1.8 seconds.",
    },
    error: {
      title: "Release publish failed",
      description: "The upload timed out. Your previous release is still live.",
    },
  },
} as const;

export const toastPositions: Array<{ value: ToastPosition; label: string }> = [
  { value: "top-left", label: "Top left" },
  { value: "top-center", label: "Top center" },
  { value: "top-right", label: "Top right" },
  { value: "bottom-left", label: "Bottom left" },
  { value: "bottom-center", label: "Bottom center" },
  { value: "bottom-right", label: "Bottom right" },
];

export interface DigestMetricFixture {
  label: string;
  value: string;
}

export interface WorkspaceDigestFixture {
  title: string;
  meta: string;
  summary: string;
  metrics: DigestMetricFixture[];
}

/** Loaded content revealed after the skeleton in the SkeletonHandoff demo. */
export const workspaceDigest: WorkspaceDigestFixture = {
  title: "Workspace digest",
  meta: "Updated 2 minutes ago · 4 sections",
  summary:
    "Three projects shipped this week. Build times are down 18% and no open incidents were reported.",
  metrics: [
    { label: "Deploys", value: "24" },
    { label: "Median build", value: "1m 42s" },
  ],
};

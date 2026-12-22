export interface ReleaseStatFixture {
  label: string;
  value: string;
}

export interface ReleaseSummaryFixture {
  version: string;
  date: string;
  title: string;
  summary: string;
  stats: ReleaseStatFixture[];
}

/** Release card content used in the VelocityTilt demo. */
export const releaseSummary: ReleaseSummaryFixture = {
  version: "0.3.0",
  date: "21 Dec 2026",
  title: "Navigation and spatial motion",
  summary:
    "Sliding tabs, floating navigation and a 3D category built on shared motion tokens and spatial utilities.",
  stats: [
    { label: "Components", value: "28 added" },
    { label: "Registry", value: "1.4 MB" },
    { label: "Bundle delta", value: "+3.1 kB" },
    { label: "Breaking", value: "None" },
  ],
};

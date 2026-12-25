export interface ReleaseMetricFixture {
  label: string;
  value: string;
}

export interface ReleaseChangeFixture {
  id: string;
  title: string;
  detail: string;
  commit: string;
  duration: string;
}

export interface ReleaseDetailFixture {
  eyebrow: string;
  title: string;
  summary: string;
  version: string;
  status: string;
  published: string;
  timings: ReleaseMetricFixture[];
  changes: ReleaseChangeFixture[];
  checks: ReleaseMetricFixture[];
}

/** Release card expanded by the MorphingDialog demo. */
export const releaseDetail: ReleaseDetailFixture = {
  eyebrow: "Release 2.4.0",
  title: "Billing that waits its turn",
  summary:
    "Invoices now queue behind the billing window, retries stop double-charging and every ledger write is verified before it ships.",
  version: "v2.4.0",
  status: "Deployed",
  published: "Shipped 6 minutes ago",
  timings: [
    { label: "Build", value: "1m 42s" },
    { label: "Test suite", value: "38s" },
    { label: "Rollout", value: "14s" },
  ],
  changes: [
    {
      id: "queue",
      title: "Queue invoices behind the billing window",
      detail: "Retries reuse the original idempotency key.",
      commit: "9f3a1c2",
      duration: "1m 12s",
    },
    {
      id: "ledger",
      title: "Verify ledger writes before commit",
      detail: "New invariant checks block mismatched totals.",
      commit: "4b7d0e8",
      duration: "22s",
    },
    {
      id: "receipts",
      title: "Send receipts after settlement",
      detail: "Receipts no longer beat the payment webhook.",
      commit: "c21e6f4",
      duration: "8s",
    },
  ],
  checks: [
    { label: "CI", value: "Passed" },
    { label: "Canary", value: "12 min · 0 errors" },
    { label: "Reviewers", value: "2 approvals" },
  ],
};

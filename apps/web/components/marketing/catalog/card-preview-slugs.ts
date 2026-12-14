/**
 * The Cards previews are full compositions, not poster captures. They render
 * live in the grid so the category never falls back to a missing poster.
 */
export const cardPreviewSlugs: ReadonlySet<string> = new Set([
  "feature-card",
  "glass-card",
  "image-card",
  "product-card",
  "profile-card",
  "spotlight-card",
  "stats-card",
  "tilt-card",
]);

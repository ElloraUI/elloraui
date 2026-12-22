export interface SearchDocFixture {
  id: string;
  title: string;
  section: string;
  summary: string;
  terms: string[];
}

/** Small documentation index used by the SearchExpand demo. */
export const searchDocs: SearchDocFixture[] = [
  {
    id: "button",
    title: "Button",
    section: "Actions",
    summary: "Variants, sizes, loading state and tactile effects.",
    terms: ["button", "action", "variant", "loading", "effect"],
  },
  {
    id: "sliding-tabs",
    title: "Sliding Tabs",
    section: "Navigation",
    summary: "A shared indicator that glides, scrubs and snaps.",
    terms: ["tabs", "pill", "indicator", "drag", "navigation"],
  },
  {
    id: "dialog",
    title: "Dialog",
    section: "Overlays",
    summary: "Modal focus trap, Escape dismissal and scroll lock.",
    terms: ["dialog", "modal", "focus", "overlay", "escape"],
  },
  {
    id: "theming",
    title: "Theming",
    section: "Guides",
    summary: "Semantic tokens, light and dark palettes, one accent.",
    terms: ["theme", "tokens", "dark", "accent", "guide"],
  },
  {
    id: "motion-tokens",
    title: "Motion tokens",
    section: "Reference",
    summary: "Durations, easings and reduced-motion contracts.",
    terms: ["motion", "duration", "easing", "reduced", "tokens"],
  },
  {
    id: "changelog",
    title: "Changelog",
    section: "Resources",
    summary: "Every release, breaking change and migration note.",
    terms: ["changelog", "release", "roadmap", "resources"],
  },
];

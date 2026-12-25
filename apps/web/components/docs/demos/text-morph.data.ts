export interface ReleasePhraseFixture {
  id: string;
  label: string;
  text: string;
}

/** Phrases cycled by the TextMorph demo, from draft to production. */
export const releasePhrases: ReleasePhraseFixture[] = [
  {
    id: "drafting",
    label: "Drafting",
    text: "Drafting release notes",
  },
  {
    id: "testing",
    label: "Testing",
    text: "Running the visual regression suite",
  },
  {
    id: "queued",
    label: "Queued",
    text: "Waiting for the production window",
  },
  {
    id: "live",
    label: "Live",
    text: "Live for 2,481 workspaces",
  },
];

export const textMorphCopy = {
  eyebrow: "Release 2.4 · rollout",
  helper:
    "Shared characters glide to their new positions; added glyphs fade and lift in.",
};

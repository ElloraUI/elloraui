/**
 * Resource library structure shared by the hub, category pages, article
 * detail pages, navbar dropdown and footer. Kept free of React imports so it
 * can be used from server pages, client navigation and unit tests alike.
 */

export type ResourceCategoryId = "guides" | "recipes" | "reference";

export interface ResourceCategoryConfig {
  id: ResourceCategoryId;
  title: string;
  /** Singular noun used in eyebrows and metadata. */
  noun: string;
  /** Short line used in the navbar and hub cards. */
  summary: string;
  /** Longer introduction shown in the category hero. */
  description: string;
  href: string;
  /** Two-digit display index used in editorial numbering. */
  index: string;
}

export interface ResourceProductLink {
  id: "documentation" | "release-notes" | "roadmap";
  title: string;
  href: string;
  summary: string;
  description: string;
}

export const resourceCategories: ResourceCategoryConfig[] = [
  {
    id: "guides",
    title: "Guides",
    noun: "Guide",
    summary: "Practical walkthroughs for accessibility, tokens and motion.",
    description:
      "Opinionated walkthroughs for the decisions behind an interface: naming controls, structuring design tokens and keeping motion useful. Each guide finishes with a repeatable review pass or pattern you can apply today.",
    href: "/resources/guides",
    index: "01",
  },
  {
    id: "recipes",
    title: "Recipes",
    noun: "Recipe",
    summary: "Composed patterns built from real ElloraUI primitives.",
    description:
      "End-to-end compositions that pair ElloraUI components with application state: settings forms, search with results and deliberate destructive flows. The code is typed, keyboard paths are covered and failure states are part of the design.",
    href: "/resources/recipes",
    index: "02",
  },
  {
    id: "reference",
    title: "Reference",
    noun: "Reference",
    summary: "Lookup tables for motion, the CLI and accessibility contracts.",
    description:
      "The pages to keep open in a second tab: timing tokens, physics helpers, CLI flags, registry payload format and the keyboard and announcement contracts of every interactive component.",
    href: "/resources/reference",
    index: "03",
  },
];

export const resourceProductLinks: ResourceProductLink[] = [
  {
    id: "documentation",
    title: "Documentation",
    href: "/docs",
    summary: "Getting started, theming and CLI",
    description:
      "Install the package or copy components with the CLI, then read the guides on theming, dark mode and animation.",
  },
  {
    id: "release-notes",
    title: "Release notes",
    href: "/changelog",
    summary: "What changed in each release",
    description:
      "Every release, what changed and what is deliberately not included — generated from the repository CHANGELOG.md.",
  },
  {
    id: "roadmap",
    title: "Roadmap",
    href: "/roadmap",
    summary: "Available today and what is next",
    description:
      "A public accounting of what ships, what is in progress and what is planned next.",
  },
];

export const resourceCategoryIds = resourceCategories.map(
  (category) => category.id
);

export function isResourceCategoryId(
  value: string
): value is ResourceCategoryId {
  return resourceCategoryIds.includes(value as ResourceCategoryId);
}

export function getResourceCategory(
  id: string
): ResourceCategoryConfig | undefined {
  return resourceCategories.find((category) => category.id === id);
}

export const resourceHubGroups = [
  {
    title: "Library",
    links: [
      {
        title: "All resources",
        href: "/resources",
        description: "Guides, recipes and reference in one place",
      },
      ...resourceCategories.map((category) => ({
        title: category.title,
        href: category.href,
        description: category.summary,
      })),
    ],
  },
  {
    title: "Product",
    links: resourceProductLinks.map((link) => ({
      title: link.title,
      href: link.href,
      description: link.summary,
    })),
  },
] as const;

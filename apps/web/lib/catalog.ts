import uiPackage from "@elloraui/ui/package.json";

import {
  componentCategories,
  components,
  type ComponentCategory,
  type ComponentEntry,
} from "../config/registry";

/**
 * The catalogue is derived from one list. A new entry in
 * `config/registry.ts` appears in the sidebar, grid and search without any
 * other edits.
 */

export const latestRelease = uiPackage.version;

/** The initial catalogue shipped every component at once. */
const INITIAL_CATALOG_RELEASE = "0.1.0";

export interface ComponentGroup {
  category: ComponentCategory;
  items: ComponentEntry[];
}

export function getComponentGroups(): ComponentGroup[] {
  return componentCategories
    .map((category) => ({
      category,
      items: components
        .filter((component) => component.category === category)
        .sort((a, b) => a.name.localeCompare(b.name, "en")),
    }))
    .filter((group) => group.items.length > 0);
}

export function getSearchText(component: ComponentEntry): string {
  return [
    component.name,
    component.category,
    component.description,
    ...component.keywords,
  ].join(" ");
}

/**
 * Ranking for the command palette. Names win, then categories and keywords;
 * descriptions only match when they contain the query. Returning 0 hides the
 * item. cmdk calls this for every item on each keystroke.
 */
export function searchScore(
  value: string,
  search: string,
  keywords: string[] = [],
): number {
  const query = search.trim().toLowerCase();
  if (!query) return 1;

  const label = value.toLowerCase();
  if (label === query) return 1;
  if (label.startsWith(query)) return 0.95;
  if (label.split(/\s+/).some((word) => word.startsWith(query))) return 0.9;
  if (label.includes(query)) return 0.8;

  const terms = keywords.map((keyword) => keyword.toLowerCase());
  if (terms.some((term) => term === query)) return 0.7;
  if (
    terms.some((term) =>
      term.split(/\s+/).some((word) => word.startsWith(query)),
    )
  ) {
    return 0.6;
  }
  if (terms.some((term) => term.includes(query))) return 0.5;

  return 0;
}

export function isNew(
  component: ComponentEntry,
  release: string = latestRelease,
): boolean {
  if (release === INITIAL_CATALOG_RELEASE) {
    return false;
  }

  return component.addedIn === release;
}

export const totalComponents = components.length;
export const totalCategories = getComponentGroups().length;

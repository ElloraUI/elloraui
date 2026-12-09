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

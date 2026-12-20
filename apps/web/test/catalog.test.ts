import { existsSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

import { describe, expect, it } from "vitest";

import {
  componentCategories,
  components,
  type ComponentEntry,
} from "../config/registry";
import {
  getAlphabeticalGroups,
  getCategoryAnchorId,
  getCategorySlug,
  getComponentGroups,
  getNewCount,
  getSearchText,
  getStarterComponent,
  isNew,
  latestRelease,
  searchScore,
  totalCategories,
  totalComponents,
} from "../lib/catalog";
import {
  defaultCatalogView,
  parseCatalogView,
} from "../lib/catalog-view";
import { categoryIcons } from "../lib/category-icons";

const docsRoot = fileURLToPath(
  new URL("../content/docs/", import.meta.url),
);

const byName = [...components].sort((a, b) =>
  a.name.localeCompare(b.name, "en"),
);

describe("component catalogue", () => {
  it("uses one entry per component and keeps slugs unique", () => {
    expect(totalComponents).toBe(components.length);
    expect(new Set(components.map((component) => component.slug)).size).toBe(
      components.length,
    );
    expect(new Set(components.map((component) => component.name)).size).toBe(
      components.length,
    );
  });

  it("places every component in exactly one non-empty category", () => {
    const groups = getComponentGroups();
    const flattened = groups.flatMap((group) => group.items);

    expect(totalCategories).toBe(groups.length);
    expect(flattened).toHaveLength(components.length);
    expect(new Set(flattened.map((component) => component.slug))).toEqual(
      new Set(components.map((component) => component.slug)),
    );

    for (const group of groups) {
      expect(group.items.length).toBeGreaterThan(0);
      expect(componentCategories).toContain(group.category);
      expect(group.items.every((item) => item.category === group.category)).toBe(
        true,
      );
    }
  });

  it("orders items predictably inside each category", () => {
    for (const group of getComponentGroups()) {
      const expected = byName
        .filter((component) => component.category === group.category)
        .map((component) => component.name);

      expect(group.items.map((component) => component.name)).toEqual(expected);
    }
  });

  it("points every entry at its documentation page", () => {
    for (const component of components) {
      const section = component.category === "Cards" ? "cards" : "components";

      expect(component.href).toBe(`/components/${component.slug}`);
      expect(
        existsSync(path.join(docsRoot, section, `${component.slug}.mdx`)),
      ).toBe(true);
    }
  });

  it("keeps descriptions and keywords usable for search", () => {
    for (const component of components) {
      const searchText = getSearchText(component).toLowerCase();

      expect(component.description.trim().length).toBeGreaterThan(20);
      expect(searchText).toContain(component.name.toLowerCase());
      expect(searchText).toContain(component.category.toLowerCase());
      expect(searchText).toContain(component.description.toLowerCase());
      expect(searchText).toContain(component.keywords[0].toLowerCase());
    }
  });

  it("has a typed icon for every category", () => {
    expect(Object.keys(categoryIcons).sort()).toEqual(
      [...componentCategories].sort(),
    );
  });

  it("only marks components added in the current catalogue release", () => {
    const button = components[0];
    const expected = components
      .filter((component) => component.addedIn === latestRelease)
      .map((component) => component.slug)
      .sort();

    expect(latestRelease).toBe("0.3.0");
    expect(expected).toContain("globe");
    expect(expected).not.toContain("button");
    expect(
      components
        .filter((component) => isNew(component))
        .map((component) => component.slug)
        .sort(),
    ).toEqual(expected);
    expect(isNew(button)).toBe(false);
    expect(isNew(components.find((component) => component.slug === "tilt-card")!)).toBe(false);

    const nextRelease: ComponentEntry = { ...button, addedIn: "0.3.0" };
    expect(isNew(nextRelease, "0.3.0")).toBe(true);
    expect(isNew(nextRelease, "0.4.0")).toBe(false);
    expect(isNew(nextRelease, "0.1.0")).toBe(false);
  });
});

describe("catalog views and index", () => {
  it("parses supported views and falls back to the catalog", () => {
    expect(parseCatalogView("catalog")).toBe("catalog");
    expect(parseCatalogView("index")).toBe("index");
    expect(parseCatalogView("previews")).toBe("previews");
    expect(parseCatalogView(["index"])).toBe("index");
    expect(parseCatalogView(undefined)).toBe("catalog");
    expect(parseCatalogView(null)).toBe("catalog");
    expect(parseCatalogView("")).toBe("catalog");
    expect(parseCatalogView("gallery")).toBe("catalog");
    expect(defaultCatalogView).toBe("catalog");
  });

  it("builds the A to Z index grouped by first letter", () => {
    const groups = getAlphabeticalGroups();
    const indexed = groups.flatMap((group) => group.items);

    expect(indexed).toHaveLength(components.length);
    expect(new Set(indexed.map((component) => component.slug)).size).toBe(
      components.length,
    );

    for (const group of groups) {
      expect(
        group.items.every(
          (component) =>
            component.name.trim().charAt(0).toUpperCase() === group.letter,
        ),
      ).toBe(true);

      const names = group.items.map((component) => component.name);
      expect(names).toEqual(
        [...names].sort((a, b) => a.localeCompare(b, "en")),
      );
    }

    for (let index = 1; index < groups.length; index += 1) {
      expect(
        groups[index - 1].letter.localeCompare(groups[index].letter, "en"),
      ).toBeLessThan(0);
    }
  });

  it("derives release counts, starter link and category anchors", () => {
    expect(getNewCount()).toBe(
      components.filter((component) => component.addedIn === latestRelease).length,
    );
    expect(getNewCount("0.1.0")).toBe(0);
    expect(getStarterComponent().slug).toBe("button");
    expect(getCategorySlug("Data Display")).toBe("data-display");
    expect(getCategoryAnchorId("Data Display")).toBe(
      "category-data-display",
    );
  });
});

describe("command palette ranking", () => {
  it("ranks a name match above a keyword match", () => {
    const button = searchScore("Button", "button", ["action", "click"]);
    const iconButton = searchScore("Icon Button", "button", ["icon"]);

    expect(button).toBe(1);
    expect(iconButton).toBeGreaterThan(0);
    expect(button).toBeGreaterThan(iconButton);
  });

  it("finds categories and keywords without fuzzy noise", () => {
    expect(searchScore("Checkbox", "check", ["Forms", "check"])).toBeGreaterThan(
      0,
    );
    expect(searchScore("Switch", "check", ["Forms", "checkbox"])).toBeGreaterThan(
      0,
    );
    expect(searchScore("Breadcrumb", "check", ["Navigation", "path"])).toBe(0);
    expect(searchScore("Button", "check", ["Actions", "click"])).toBe(0);
  });

  it("returns every item for an empty query", () => {
    expect(searchScore("Anything", "  ")).toBe(1);
  });
});

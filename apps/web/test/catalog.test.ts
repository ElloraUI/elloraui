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
  getComponentGroups,
  getSearchText,
  isNew,
  latestRelease,
  searchScore,
  totalCategories,
  totalComponents,
} from "../lib/catalog";
import { categoryIcons } from "../lib/category-icons";

const docsRoot = fileURLToPath(
  new URL("../content/docs/", import.meta.url),
);

const byName = [...components].sort((a, b) =>
  a.name.localeCompare(b.name, "en"),
);

const newInThisRelease = [
  "tilt-card",
  "spotlight-card",
  "image-card",
  "feature-card",
  "glass-card",
  "profile-card",
  "stats-card",
  "product-card",
];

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

  it("only marks components added after the first catalogue release", () => {
    const button = components[0];

    expect(latestRelease).toBe("0.2.0");
    expect(
      components
        .filter((component) => isNew(component))
        .map((component) => component.slug)
        .sort(),
    ).toEqual([...newInThisRelease].sort());
    expect(isNew(button)).toBe(false);

    const nextRelease: ComponentEntry = { ...button, addedIn: "0.2.0" };
    expect(isNew(nextRelease, "0.2.0")).toBe(true);
    expect(isNew(nextRelease, "0.3.0")).toBe(false);
    expect(isNew(nextRelease, "0.1.0")).toBe(false);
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

export const catalogViews = ["catalog", "index", "previews"] as const;

export type CatalogView = (typeof catalogViews)[number];

export const defaultCatalogView: CatalogView = "catalog";

export function parseCatalogView(
  value: string | string[] | undefined | null,
): CatalogView {
  const candidate = Array.isArray(value) ? value[0] : value;

  if (candidate === "catalog" || candidate === "index" || candidate === "previews") {
    return candidate;
  }

  return defaultCatalogView;
}

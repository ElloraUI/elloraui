import type { MDXContent } from "mdx/types";

import {
  getResourceCategory,
  isResourceCategoryId,
  resourceCategories,
  type ResourceCategoryConfig,
  type ResourceCategoryId,
} from "@/config/resources";
import { resourcePages } from "@/content.generated/resources";
import {
  resourcesMeta,
  type ResourceMetaRecord,
} from "@/content.generated/resources-meta";

export interface ResourceSummary {
  id: string;
  slug: string;
  category: ResourceCategoryId;
  title: string;
  description: string;
  updated: string;
  url: string;
  readingTime: number;
  wordCount: number;
  source: string;
}

export interface ResourceArticle extends ResourceSummary {
  body: MDXContent;
}

export interface ResourceLibraryGroup {
  category: ResourceCategoryConfig;
  items: ResourceSummary[];
  totalMinutes: number;
}

export interface ResourceNeighbors {
  previous: ResourceArticle | null;
  next: ResourceArticle | null;
}

function toSummary(record: ResourceMetaRecord): ResourceSummary | null {
  if (!isResourceCategoryId(record.category)) {
    return null;
  }

  return {
    id: record.id,
    slug: record.slug,
    category: record.category,
    title: record.title,
    description: record.description,
    updated: record.updated,
    url: record.url,
    readingTime: record.readingTime,
    wordCount: record.wordCount,
    source: record.source,
  };
}

const summaryById = new Map<string, ResourceSummary>();

const resourceSummaries: ResourceSummary[] = [];

for (const record of resourcesMeta) {
  const summary = toSummary(record);
  if (!summary) continue;
  summaryById.set(summary.id, summary);
  resourceSummaries.push(summary);
}

const articleById = new Map<string, ResourceArticle>();

const resourceArticles: ResourceArticle[] = [];

for (const page of resourcePages) {
  const summary = summaryById.get(page.id);
  if (!summary) continue;
  const article: ResourceArticle = { ...summary, body: page.body };
  articleById.set(article.id, article);
  resourceArticles.push(article);
}

/** Category metadata in display order, with its articles. */
export function getResourceLibrary(): ResourceLibraryGroup[] {
  return resourceCategories
    .map((category) => {
      const items = resourceSummaries.filter(
        (item) => item.category === category.id
      );

      return {
        category,
        items,
        totalMinutes: items.reduce((sum, item) => sum + item.readingTime, 0),
      };
    })
    .filter((group) => group.items.length > 0);
}

export function getResourceSummaries(): ResourceSummary[] {
  return resourceSummaries;
}

export function getResourcesByCategory(
  categoryId: ResourceCategoryId
): ResourceSummary[] {
  return resourceSummaries.filter((item) => item.category === categoryId);
}

export function getResource(
  categoryId: string,
  slug: string
): ResourceArticle | undefined {
  return articleById.get(`${categoryId}/${slug}`);
}

export function getResourceNeighbors(article: ResourceArticle): ResourceNeighbors {
  const siblings = resourceSummaries.filter(
    (item) => item.category === article.category
  );
  const index = siblings.findIndex((item) => item.id === article.id);

  const resolve = (summary: ResourceSummary | undefined) =>
    summary ? articleById.get(summary.id) ?? null : null;

  return {
    previous: resolve(index > 0 ? siblings[index - 1] : undefined),
    next: resolve(
      index >= 0 && index < siblings.length - 1
        ? siblings[index + 1]
        : undefined
    ),
  };
}

export interface ResourceSidebarGroup {
  id: ResourceCategoryId;
  title: string;
  href: string;
  items: { title: string; url: string }[];
}

/** Serializable library tree for the detail-page sidebar (client safe). */
export function getResourceSidebarGroups(): ResourceSidebarGroup[] {
  return getResourceLibrary().map((group) => ({
    id: group.category.id,
    title: group.category.title,
    href: group.category.href,
    items: group.items.map((item) => ({
      title: item.title,
      url: item.url,
    })),
  }));
}

export function getCategorySummary(categoryId: ResourceCategoryId) {
  const category = getResourceCategory(categoryId);
  if (!category) return null;

  const items = getResourcesByCategory(categoryId);

  return {
    category,
    items,
    count: items.length,
    totalMinutes: items.reduce((sum, item) => sum + item.readingTime, 0),
    updated: items
      .map((item) => item.updated)
      .filter(Boolean)
      .sort()
      .at(-1),
  };
}

export const totalResourceCount = resourceSummaries.length;

/** Latest `updated` date across the library, as an ISO day string. */
export const latestResourceUpdate = resourceSummaries
  .map((item) => item.updated)
  .filter(Boolean)
  .sort()
  .at(-1);

export { formatIsoDate as formatResourceDate } from "./date";

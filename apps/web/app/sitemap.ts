import type { MetadataRoute } from "next";

import { resourceCategories } from "@/config/resources";
import { components } from "@/config/registry";
import { siteConfig } from "@/config/site";
import { resourcesMeta } from "@/content.generated/resources-meta";
import { getPages } from "@/lib/source";

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();

  const marketingRoutes: MetadataRoute.Sitemap = [
    {
      url: siteConfig.url,
      lastModified: now,
      changeFrequency: "monthly",
      priority: 1,
    },
    {
      url: `${siteConfig.url}/docs`,
      lastModified: now,
      changeFrequency: "weekly",
      priority: 0.9,
    },
    {
      url: `${siteConfig.url}/components`,
      lastModified: now,
      changeFrequency: "weekly",
      priority: 0.9,
    },
    {
      url: `${siteConfig.url}/blocks`,
      lastModified: now,
      changeFrequency: "monthly",
      priority: 0.8,
    },
    {
      url: `${siteConfig.url}/templates`,
      lastModified: now,
      changeFrequency: "monthly",
      priority: 0.8,
    },
    {
      url: `${siteConfig.url}/resources`,
      lastModified: now,
      changeFrequency: "weekly",
      priority: 0.9,
    },
    {
      url: `${siteConfig.url}/changelog`,
      lastModified: now,
      changeFrequency: "monthly",
      priority: 0.5,
    },
    {
      url: `${siteConfig.url}/roadmap`,
      lastModified: now,
      changeFrequency: "monthly",
      priority: 0.5,
    },
  ];

  const docsRoutes: MetadataRoute.Sitemap = getPages()
    .filter((page) => page.slug[0] !== "components" && page.slug[0] !== "cards")
    .map((page) => ({
      url: `${siteConfig.url}${page.url}`,
      lastModified: now,
      changeFrequency: "weekly",
      priority: 0.8,
    }));

  const componentRoutes: MetadataRoute.Sitemap = components.map(
    (component) => ({
      url: `${siteConfig.url}${component.href}`,
      lastModified: now,
      changeFrequency: "monthly",
      priority: 0.7,
    })
  );

  const resourceRoutes: MetadataRoute.Sitemap = [
    ...resourceCategories.map((category) => ({
      url: `${siteConfig.url}${category.href}`,
      lastModified: now,
      changeFrequency: "weekly" as const,
      priority: 0.8,
    })),
    ...resourcesMeta.map((resource) => ({
      url: `${siteConfig.url}${resource.url}`,
      lastModified: new Date(resource.updated),
      changeFrequency: "monthly" as const,
      priority: 0.7,
    })),
  ];

  return [
    ...marketingRoutes,
    ...resourceRoutes,
    ...docsRoutes,
    ...componentRoutes,
  ];
}
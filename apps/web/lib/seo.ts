import type { Metadata } from "next";

import { siteConfig } from "@/config/site";

const OG_WIDTH = 1200;
const OG_HEIGHT = 630;
const LLMS_INDEX_URL = `${siteConfig.url}/llms.txt`;

export interface PageMetadataInput {
  title: string;
  description: string;
  /** Site-relative path beginning with `/`. */
  path: string;
  type?: "website" | "article";
  keywords?: string[];
  modifiedTime?: string;
  section?: string;
}

export function absoluteUrl(path: string): string {
  if (/^https?:\/\//.test(path)) {
    return path;
  }

  return new URL(path, siteConfig.url).toString();
}

/**
 * Page-level metadata with canonical URL, Open Graph and Twitter card.
 * Uses the site-wide OG image so every page has complete social metadata
 * without introducing a runtime image service.
 */
export function buildPageMetadata({
  title,
  description,
  path,
  type = "website",
  keywords,
  modifiedTime,
  section,
}: PageMetadataInput): Metadata {
  const url = absoluteUrl(path);
  const socialTitle = `${title} — ${siteConfig.name}`;
  const imageAlt = `${socialTitle} — components you can own.`;

  return {
    title,
    description,
    ...(keywords && keywords.length > 0 ? { keywords } : {}),
    alternates: {
      canonical: path,
      types: {
        "text/plain": LLMS_INDEX_URL,
      },
    },
    openGraph:
      type === "article"
        ? {
            type: "article",
            locale: "en_US",
            url,
            title: socialTitle,
            description,
            siteName: siteConfig.name,
            ...(modifiedTime ? { modifiedTime } : {}),
            ...(section ? { section } : {}),
            images: [
              {
                url: siteConfig.ogImage,
                width: OG_WIDTH,
                height: OG_HEIGHT,
                alt: imageAlt,
              },
            ],
          }
        : {
            type: "website",
            locale: "en_US",
            url,
            title: socialTitle,
            description,
            siteName: siteConfig.name,
            images: [
              {
                url: siteConfig.ogImage,
                width: OG_WIDTH,
                height: OG_HEIGHT,
                alt: imageAlt,
              },
            ],
          },
    twitter: {
      card: "summary_large_image",
      title: socialTitle,
      description,
      images: [siteConfig.ogImage],
    },
  };
}

/* -------------------------------------------------------------------------- */
/* JSON-LD builders                                                           */
/* -------------------------------------------------------------------------- */

export interface BreadcrumbItem {
  name: string;
  path: string;
}

export function breadcrumbJsonLd(items: BreadcrumbItem[]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.name,
      item: absoluteUrl(item.path),
    })),
  };
}

export interface CollectionItem {
  name: string;
  path: string;
  description?: string;
}

export interface CollectionPageJsonLdInput {
  name: string;
  description: string;
  path: string;
  items: CollectionItem[];
  /** Schema type for the collection page, defaults to CollectionPage. */
  type?: "CollectionPage" | "WebPage";
}

export function collectionPageJsonLd({
  name,
  description,
  path,
  items,
  type = "CollectionPage",
}: CollectionPageJsonLdInput) {
  return {
    "@context": "https://schema.org",
    "@type": type,
    name,
    description,
    url: absoluteUrl(path),
    inLanguage: "en",
    isPartOf: {
      "@type": "WebSite",
      name: siteConfig.name,
      url: siteConfig.url,
    },
    mainEntity: {
      "@type": "ItemList",
      numberOfItems: items.length,
      itemListElement: items.map((item, index) => ({
        "@type": "ListItem",
        position: index + 1,
        name: item.name,
        ...(item.description ? { description: item.description } : {}),
        url: absoluteUrl(item.path),
      })),
    },
  };
}

export interface ArticleJsonLdInput {
  title: string;
  description: string;
  path: string;
  category: string;
  categoryPath: string;
  updated?: string;
  wordCount?: number;
  readingMinutes?: number;
}

export function articleJsonLd({
  title,
  description,
  path,
  category,
  categoryPath,
  updated,
  wordCount,
  readingMinutes,
}: ArticleJsonLdInput) {
  return {
    "@context": "https://schema.org",
    "@type": "TechArticle",
    headline: title,
    description,
    url: absoluteUrl(path),
    mainEntityOfPage: {
      "@type": "WebPage",
      "@id": absoluteUrl(path),
    },
    inLanguage: "en",
    articleSection: category,
    ...(updated ? { dateModified: updated } : {}),
    ...(wordCount ? { wordCount } : {}),
    ...(readingMinutes ? { timeRequired: `PT${readingMinutes}M` } : {}),
    author: {
      "@type": "Organization",
      name: siteConfig.name,
      url: siteConfig.url,
    },
    publisher: {
      "@type": "Organization",
      name: siteConfig.name,
      url: siteConfig.url,
    },
    isPartOf: {
      "@type": "CollectionPage",
      name: `${category} — ElloraUI Resources`,
      url: absoluteUrl(categoryPath),
    },
  };
}

export interface WebPageJsonLdInput {
  name: string;
  description: string;
  path: string;
  modifiedTime?: string;
  hasPart?: CollectionItem[];
}

export function webPageJsonLd({
  name,
  description,
  path,
  modifiedTime,
  hasPart,
}: WebPageJsonLdInput) {
  return {
    "@context": "https://schema.org",
    "@type": "WebPage",
    name,
    description,
    url: absoluteUrl(path),
    inLanguage: "en",
    ...(modifiedTime ? { dateModified: modifiedTime } : {}),
    isPartOf: {
      "@type": "WebSite",
      name: siteConfig.name,
      url: siteConfig.url,
    },
    ...(hasPart && hasPart.length > 0
      ? {
          hasPart: hasPart.map((item) => ({
            "@type": "WebPage",
            name: item.name,
            url: absoluteUrl(item.path),
          })),
        }
      : {}),
  };
}

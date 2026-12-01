import type { Metadata } from "next";
import { absoluteUrl, siteConfig } from "@/config/site";

/**
 * Per-page metadata with consistent canonical, keywords, Open Graph and Twitter tags.
 * Next.js replaces (not merges) a parent's `openGraph` when a page defines one,
 * so every page builds the full object here. OG images come from the nearest
 * `opengraph-image` file convention.
 */
export function pageMetadata({
  title,
  description,
  path,
  keywords,
  ogType = "website",
  ogTitle,
  publishedTime,
  modifiedTime,
  authors,
}: {
  title: string;
  description: string;
  path: string;
  keywords?: string[];
  ogType?: "website" | "article";
  ogTitle?: string;
  publishedTime?: string;
  modifiedTime?: string;
  authors?: string[];
}): Metadata {
  const canonicalUrl = absoluteUrl(path);
  const socialTitle = ogTitle ?? `${title} | ${siteConfig.name}`;

  return {
    title,
    description,
    ...(keywords?.length ? { keywords } : {}),
    alternates: { canonical: canonicalUrl },
    openGraph:
      ogType === "article"
        ? {
            type: "article",
            siteName: siteConfig.name,
            locale: siteConfig.locale,
            url: canonicalUrl,
            title: socialTitle,
            description,
            publishedTime,
            modifiedTime,
            authors,
          }
        : {
            type: "website",
            siteName: siteConfig.name,
            locale: siteConfig.locale,
            url: canonicalUrl,
            title: socialTitle,
            description,
          },
    twitter: {
      card: "summary_large_image",
      title: socialTitle,
      description,
    },
  };
}

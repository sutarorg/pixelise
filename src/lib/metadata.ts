import type { Metadata } from "next";
import { siteConfig } from "@/config/site";

/**
 * Per-page metadata with consistent canonical, Open Graph and Twitter tags.
 * Next.js replaces (not merges) a parent's `openGraph` when a page defines one,
 * so every page builds the full object here. OG images come from the nearest
 * `opengraph-image` file convention.
 */
export function pageMetadata({
  title,
  description,
  path,
  absoluteTitle = false,
}: {
  title: string;
  description: string;
  path: string;
  absoluteTitle?: boolean;
}): Metadata {
  const fullTitle = absoluteTitle ? title : `${title} · ${siteConfig.name}`;
  return {
    title: absoluteTitle ? { absolute: title } : title,
    description,
    alternates: { canonical: path },
    openGraph: {
      type: "website",
      siteName: siteConfig.name,
      locale: siteConfig.locale,
      url: path,
      title: fullTitle,
      description,
    },
    twitter: { card: "summary_large_image", title: fullTitle, description },
  };
}

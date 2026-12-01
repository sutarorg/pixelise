import type { ComponentType } from "react";

export type Source = {
  id: string;
  title: string;
  publisher: string;
  url: string;
  /** Date we read the page (ISO). */
  accessed: string;
  note?: string;
};

export type BlogPost = {
  slug: string;
  title: string;
  /** Short title for cards / OG images. */
  shortTitle: string;
  /** SEO <title> segment before `| Pixelise`. */
  metaTitle: string;
  /** Exact SEO meta description. */
  metaDescription: string;
  keywords: string[];
  description: string;
  competitor: string;
  published: string;
  updated: string;
  author: string;
  readingMinutes: number;
  toc: { id: string; label: string }[];
  sources: Source[];
  Body: ComponentType;
};

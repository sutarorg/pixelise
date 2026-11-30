import { pixeliseVsMakeugc } from "./pixelise-vs-makeugc";
import { pixeliseVsMorphads } from "./pixelise-vs-morphads";
import { pixeliseVsOpenart } from "./pixelise-vs-openart";
import type { BlogPost } from "./types";

export type { BlogPost, Source } from "./types";

/** Newest first. */
export const blogPosts: BlogPost[] = [pixeliseVsMakeugc, pixeliseVsMorphads, pixeliseVsOpenart];

export function getPost(slug: string): BlogPost | undefined {
  return blogPosts.find((p) => p.slug === slug);
}

export function formatPostDate(iso: string): string {
  return new Intl.DateTimeFormat("en-IN", { day: "numeric", month: "long", year: "numeric", timeZone: "Asia/Kolkata" }).format(new Date(`${iso}T00:00:00+05:30`));
}

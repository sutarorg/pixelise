/**
 * “Shot by no one.” showcase videos. Source: six Google Drive files supplied
 * by the Pixelise owner (downloaded 30 Nov 2026 via authorised share links;
 * byte sizes verified against Drive metadata). See
 * docs/CONTENT_AND_ASSET_MANIFEST.md for checksums and rights status.
 *
 * These are owner-supplied showcase examples of AI UGC-style ads. They are not
 * labelled as Pixelise customer work, and several differ from Pixelise's
 * standard 15-second output, so duration is shown per clip.
 */
export type ShowcaseVideo = {
  id: string;
  title: string;
  category: "Beauty & Hair care" | "Fashion" | "Footwear" | "Beverages";
  description: string;
  src: string;
  poster: string;
  width: number;
  height: number;
  durationSeconds: number;
  uploadDate: string;
  hasAudio: true;
  sourceUrl: string;
};

export const showcaseVideos: ShowcaseVideo[] = [
  {
    id: "hair-care",
    title: "Hair care",
    category: "Beauty & Hair care",
    description: "Close-up beauty spot with an on-screen caption.",
    src: "/media/ads/hair-care.mp4",
    poster: "/media/ads/hair-care-poster.webp",
    width: 540,
    height: 960,
    durationSeconds: 14.6,
    uploadDate: "2026-11-30T10:00:00+05:30",
    hasAudio: true,
    sourceUrl: "https://drive.google.com/file/d/1S5p2w9UcREpJjJMZ8Zx62RYGzSbzk07A/view",
  },
  {
    id: "everyday-tote",
    title: "Everyday tote",
    category: "Fashion",
    description: "A creator presents a quilted fabric tote in a sunlit room.",
    src: "/media/ads/everyday-tote.mp4",
    poster: "/media/ads/everyday-tote-poster.webp",
    width: 540,
    height: 960,
    durationSeconds: 15.1,
    uploadDate: "2026-11-30T10:00:00+05:30",
    hasAudio: true,
    sourceUrl: "https://drive.google.com/file/d/1MpQPibbHPvYjqKaHNxVWGZjCOkqcrGBv/view",
  },
  {
    id: "hair-serum",
    title: "Hair serum",
    category: "Beauty & Hair care",
    description: "Talking-head routine video for a hair serum.",
    src: "/media/ads/hair-serum.mp4",
    poster: "/media/ads/hair-serum-poster.webp",
    width: 540,
    height: 960,
    durationSeconds: 30.1,
    uploadDate: "2026-11-30T10:00:00+05:30",
    hasAudio: true,
    sourceUrl: "https://drive.google.com/file/d/16iugqb3fHOMbaDSBVxldcAuXkrYsiPDv/view",
  },
  {
    id: "everyday-sneakers",
    title: "Everyday sneakers",
    category: "Footwear",
    description: "Selfie-style first impressions of a pair of sneakers.",
    src: "/media/ads/everyday-sneakers.mp4",
    poster: "/media/ads/everyday-sneakers-poster.webp",
    width: 540,
    height: 960,
    durationSeconds: 8,
    uploadDate: "2026-11-30T10:00:00+05:30",
    hasAudio: true,
    sourceUrl: "https://drive.google.com/file/d/1yWqewIe96ctOYsv_eNp0IWnQKP3wtuNj/view",
  },
  {
    id: "energy-drink",
    title: "Energy drink",
    category: "Beverages",
    description: "Casual desk-side recommendation of a canned drink.",
    src: "/media/ads/energy-drink.mp4",
    poster: "/media/ads/energy-drink-poster.webp",
    width: 540,
    height: 960,
    durationSeconds: 8,
    uploadDate: "2026-11-30T10:00:00+05:30",
    hasAudio: true,
    sourceUrl: "https://drive.google.com/file/d/1djjbXl5LQ-utmTmD01LxAvPAwQWt1YkN/view",
  },
  {
    id: "sneaker-walkthrough",
    title: "Sneaker walkthrough",
    category: "Footwear",
    description: "Product close-ups and street shots with burned-in captions.",
    src: "/media/ads/sneaker-walkthrough.mp4",
    poster: "/media/ads/sneaker-walkthrough-poster.webp",
    width: 480,
    height: 854,
    durationSeconds: 41.1,
    uploadDate: "2026-11-30T10:00:00+05:30",
    hasAudio: true,
    sourceUrl: "https://drive.google.com/file/d/1ddJJE5PODuY1Imt1XRpqT-Ptw2mAnyp7/view",
  },
];

export const showcaseCategories = Array.from(new Set(showcaseVideos.map((v) => v.category)));

export function formatDuration(seconds: number): string {
  const s = Math.round(seconds);
  return s < 60 ? `${s} sec` : `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
}

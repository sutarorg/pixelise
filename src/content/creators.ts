import data from "./creators.json";

export type CreatorStatus = "pending" | "generated";

export type Creator = {
  id: string;
  slug: string;
  displayName: string;
  categorySlug: string;
  category: string;
  ageAppearance: string;
  presentation: "feminine" | "masculine";
  personality: string;
  styling: string;
  visualDescription: string;
  setting: string;
  /** Only languages verified end-to-end with the video model. Empty until tested (Prompt 3). */
  testedLanguages: string[];
  generationBatch: number;
  status: CreatorStatus;
  previewImage: string;
  startingFrameImage: string;
  featuredRank: number | null;
  synthetic: true;
};

export const creatorCategories = [
  { slug: "beauty-skincare", label: "Beauty & Skincare" },
  { slug: "fashion-lifestyle", label: "Fashion & Lifestyle" },
  { slug: "technology-gadgets", label: "Technology & Gadgets" },
  { slug: "fitness-wellness", label: "Fitness & Wellness" },
  { slug: "food-beverages", label: "Food & Beverages" },
  { slug: "home-kitchen", label: "Home & Kitchen" },
  { slug: "parenting-family", label: "Parenting & Family" },
  { slug: "education-career", label: "Education & Career" },
  { slug: "travel-experiences", label: "Travel & Experiences" },
  { slug: "general-shopping", label: "General Products & Shopping" },
] as const;

/** Full contractual roster (50), including personas whose portraits are not generated yet. */
export const allCreators = data.creators as Creator[];

/** Only creators with a real generated portrait may appear publicly. */
export const publishedCreators = allCreators.filter((c) => c.status === "generated");

export const rosterComplete = publishedCreators.length === allCreators.length;

/** Homepage editorial selection: up to 14 generated creators, stable order. */
export function getFeaturedCreators(limit = 14): Creator[] {
  return [...publishedCreators]
    .sort((a, b) => {
      const ra = a.featuredRank ?? 1000;
      const rb = b.featuredRank ?? 1000;
      return ra - rb || a.id.localeCompare(b.id);
    })
    .slice(0, limit);
}

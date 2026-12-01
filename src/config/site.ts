/**
 * Site-wide configuration. Single source of truth for brand name, URLs and
 * routing used by the marketing site. Later prompts (auth/app/admin/backend)
 * must import from here rather than hard-coding values.
 */

function resolveSiteUrl(): string {
  const explicit = process.env.NEXT_PUBLIC_SITE_URL?.trim();
  if (explicit) return explicit.replace(/\/$/, "");
  const vercelProd = process.env.VERCEL_PROJECT_PRODUCTION_URL?.trim();
  if (vercelProd) return `https://${vercelProd.replace(/\/$/, "")}`;
  const vercelPreview = process.env.VERCEL_URL?.trim();
  if (vercelPreview) return `https://${vercelPreview.replace(/\/$/, "")}`;
  return "http://localhost:3000";
}

export const siteConfig = {
  name: "Pixelise",
  legalName: "Pixelise",
  tagline: "AI UGC video ads for Indian brands",
  description:
    "Create realistic Indian creator-style video ads with AI. Choose from fictional Indian AI creators, approve your script and generate a 15-second vertical ad — no cameras, influencers or editing teams.",
  url: resolveSiteUrl(),
  locale: "en_IN",
  /** Contact is handled via the /contact form; no public inbox is published. */
  contactPath: "/contact",
  /** Social accounts: none supplied by the owner. Do not add placeholders. */
  social: [] as { label: string; href: string }[],
} as const;

/** Routes that later prompts implement. Linked now, built in Prompt 2/3. */
export const appRoutes = {
  signup: "/signup",
  login: "/login",
  // Pixelise Studio (Prompt 3)
  studioDashboard: "/dashboard",
  studioCreate: "/create",
  studioProducts: "/products",
  studioProductNew: "/products/new",
  studioProjects: "/projects",
  studioVideos: "/videos",
  studioCreators: "/studio/creators",
  studioCredits: "/credits",
  studioPurchases: "/purchases",
  studioSettings: "/settings",
  studioHelp: "/help",
  // Pixelise Admin (Prompt 4)
  admin: "/admin",
  adminUsers: "/admin/users",
  adminCreators: "/admin/creators",
  adminCategories: "/admin/categories",
  adminProducts: "/admin/products",
  adminGenerations: "/admin/generations",
  adminPayments: "/admin/payments",
  adminCredits: "/admin/credits",
  adminPackages: "/admin/packages",
  adminTestimonials: "/admin/testimonials",
  adminExamples: "/admin/examples",
  adminEmails: "/admin/emails",
  adminSettings: "/admin/settings",
} as const;

export const marketingNav = [
  { label: "How It Works", href: "/how-it-works", anchor: "#how-it-works" },
  { label: "Creators", href: "/ai-creators", anchor: "#creators" },
  { label: "Pricing", href: "/pricing", anchor: "#pricing" },
  { label: "FAQ", href: "/faq", anchor: "#faq" },
  { label: "Blog", href: "/blog", anchor: null },
] as const;

export const footerNav = {
  product: [
    { label: "How it works", href: "/how-it-works" },
    { label: "AI creators", href: "/ai-creators" },
    { label: "Examples", href: "/examples" },
    { label: "Pricing", href: "/pricing" },
    { label: "Blog", href: "/blog" },
  ],
  company: [
    { label: "Contact", href: "/contact" },
    { label: "Help & FAQ", href: "/faq" },
  ],
  legal: [
    { label: "Privacy policy", href: "/privacy" },
    { label: "Terms of service", href: "/terms" },
    { label: "Refund policy", href: "/refund-policy" },
    { label: "AI disclosure", href: "/ai-disclosure" },
  ],
} as const;

export function absoluteUrl(path = "/"): string {
  return `${siteConfig.url}${path.startsWith("/") ? path : `/${path}`}`;
}

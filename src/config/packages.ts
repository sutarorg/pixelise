/**
 * AUTHORITATIVE one-time credit package configuration.
 *
 * Marketing UI reads from here today. Prompt 4 must seed the `credit_packages`
 * database table from this file (or replace this module with a DB read) and
 * verify each entry against the matching Dodo Payments product/price before
 * launch. Amounts are stored in paise (integer) to avoid float errors.
 * No subscriptions or renewals exist — do not add any.
 */
export type CreditPackage = {
  id: "mini" | "creator" | "growth" | "agency";
  name: string;
  pricePaise: number;
  credits: number;
  featured: boolean;
  summary: string;
  /** Filled in Prompt 4 after the product is created in Dodo. */
  dodoProductId: string | null;
};

export const CURRENCY = "INR" as const;

export const creditPackages: readonly CreditPackage[] = [
  {
    id: "mini",
    name: "Mini",
    pricePaise: 49_900,
    credits: 2,
    featured: false,
    summary: "Try Pixelise on a couple of products.",
    dodoProductId: null,
  },
  {
    id: "creator",
    name: "Creator",
    pricePaise: 99_900,
    credits: 5,
    featured: true,
    summary: "Test hooks and creators for one launch.",
    dodoProductId: null,
  },
  {
    id: "growth",
    name: "Growth",
    pricePaise: 1_99_900,
    credits: 12,
    featured: false,
    summary: "Regular creative testing for a growing brand.",
    dodoProductId: null,
  },
  {
    id: "agency",
    name: "Agency",
    pricePaise: 4_99_900,
    credits: 32,
    featured: false,
    summary: "Volume for agencies and multi-product catalogues.",
    dodoProductId: null,
  },
] as const;

const inr = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: CURRENCY,
  maximumFractionDigits: 0,
});
const inrPrecise = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: CURRENCY,
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

export function formatPrice(pricePaise: number): string {
  return inr.format(pricePaise / 100);
}

/** Effective price per video, rounded half-up to 2 decimals. */
export function perVideoPaise(pkg: Pick<CreditPackage, "pricePaise" | "credits">): number {
  return Math.round(pkg.pricePaise / pkg.credits);
}

export function formatPerVideo(pkg: Pick<CreditPackage, "pricePaise" | "credits">): string {
  return inrPrecise.format(perVideoPaise(pkg) / 100);
}

export function getPackage(id: CreditPackage["id"]): CreditPackage | undefined {
  return creditPackages.find((p) => p.id === id);
}

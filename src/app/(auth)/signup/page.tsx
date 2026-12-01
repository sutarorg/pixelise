import type { Metadata } from "next";
import { SignupForm } from "@/components/auth/forms/signup-form";
import { creditPackages } from "@/config/packages";
import { redirectFromSearch } from "@/lib/auth/redirects";

export const metadata: Metadata = {
  title: "Create your account",
  description:
    "Create a Pixelise account. One credit buys one finished 15-second AI UGC ad — one-time INR credit packs, no subscription.",
  alternates: { canonical: "/signup" },
  robots: { index: false, follow: false },
};

/** Reads `?pack=` / `?next=`, so this route renders at request time rather than prerendering. */
export const instant = false;

export default async function SignupPage({ searchParams }: PageProps<"/signup">) {
  const params = new URLSearchParams((await searchParams) as Record<string, string>);
  const pack = params.get("pack");
  const next = params.get("next") ? redirectFromSearch(params) : null;
  // Only the four real package ids are carried through, so a crafted `pack`
  // can't inject a path into the post-verification destination.
  const safePack = pack && creditPackages.some((p) => p.id === pack) ? pack : null;
  return <SignupForm pack={safePack} next={next} />;
}

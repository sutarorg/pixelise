import type { Metadata } from "next";
import { VerifyEmailView } from "@/components/auth/forms/verify-email-view";

export const metadata: Metadata = {
  title: "Verify your email",
  description:
    "Confirm the email address on your Pixelise account. Request a fresh verification link if the first one expired.",
  alternates: { canonical: "/verify-email" },
  robots: { index: false, follow: false },
};

/** Reads `?email=` / `?link=`, so this route renders at request time rather than prerendering. */
export const instant = false;

export default async function VerifyEmailPage({ searchParams }: PageProps<"/verify-email">) {
  const params = new URLSearchParams((await searchParams) as Record<string, string>);
  const email = params.get("email");
  const notice =
    params.get("link") === "unavailable"
      ? "That verification link could not be opened from here. Request a fresh one below — it works the same way."
      : null;
  return <VerifyEmailView email={email} notice={notice} />;
}

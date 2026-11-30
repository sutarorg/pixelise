import type { Metadata } from "next";
import { CallbackView } from "@/components/auth/forms/callback-view";

export const metadata: Metadata = {
  title: "Signing you in",
  description: "Completing your Pixelise sign-in hand-off.",
  alternates: { canonical: "/auth/callback" },
  robots: { index: false, follow: false },
};

/** Reads the PKCE `code`, so this route renders at request time rather than prerendering. */
export const instant = false;

export default async function AuthCallbackPage({ searchParams }: PageProps<"/auth/callback">) {
  const params = new URLSearchParams((await searchParams) as Record<string, string>);
  const code = params.get("code");
  const error = params.get("error");
  const next = params.get("next");
  return (
    <CallbackView
      hasCode={Boolean(code)}
      error={error}
      next={next && next.startsWith("/") && !next.startsWith("//") ? next : null}
    />
  );
}

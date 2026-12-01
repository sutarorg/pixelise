import type { Metadata } from "next";
import { LoginForm } from "@/components/auth/forms/login-form";
import { redirectFromSearch } from "@/lib/auth/redirects";

export const metadata: Metadata = {
  title: "Sign in",
  description:
    "Sign in to Pixelise with your email and password. Your session stays in a secure cookie on this device.",
  alternates: { canonical: "/login" },
  robots: { index: false, follow: false },
};

/** Reads `?next=`, so this route renders at request time rather than prerendering. */
export const instant = false;

export default async function LoginPage({ searchParams }: PageProps<"/login">) {
  const params = new URLSearchParams((await searchParams) as Record<string, string>);
  // Only surface the notice when the visitor explicitly asked to continue
  // somewhere — the default destination is not a user request.
  const next = params.get("next") ? redirectFromSearch(params) : null;
  const authError = params.get("error");
  const loggedOut = params.get("loggedout") === "1";
  const passwordReset = params.get("reset") === "done";
  return (
    <LoginForm
      next={next}
      authError={authError}
      loggedOut={loggedOut}
      passwordReset={passwordReset}
    />
  );
}

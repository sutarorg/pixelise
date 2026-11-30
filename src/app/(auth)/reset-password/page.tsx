import type { Metadata } from "next";
import { ResetPasswordForm } from "@/components/auth/forms/reset-password-form";

export const metadata: Metadata = {
  title: "Set a new password",
  description:
    "Set a new Pixelise password from the reset link in your email. The link expires and can only be used once.",
  alternates: { canonical: "/reset-password" },
  robots: { index: false, follow: false },
};

/** Reads `?token=` / `?expired=`, so this route renders at request time rather than prerendering. */
export const instant = false;

export default async function ResetPasswordPage({ searchParams }: PageProps<"/reset-password">) {
  const params = new URLSearchParams((await searchParams) as Record<string, string>);
  const token = params.get("token");
  const expired = params.get("expired") === "1" || params.get("status") === "expired";
  return <ResetPasswordForm token={token} expired={expired} />;
}

import type { Metadata } from "next";
import { ForgotPasswordForm } from "@/components/auth/forms/forgot-password-form";

export const metadata: Metadata = {
  title: "Reset your password",
  description:
    "Request a Pixelise password reset link. We send the same message whether or not the email is registered.",
  alternates: { canonical: "/forgot-password" },
  robots: { index: false, follow: false },
};

export default function ForgotPasswordPage() {
  return <ForgotPasswordForm />;
}

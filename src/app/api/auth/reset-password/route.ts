/**
 * POST /api/auth/reset-password
 *
 * Consumes a password-reset `token_hash` (from the email link) and sets a new
 * password. The recovery token is single-use and short-lived, enforced by
 * Supabase's `updatePassword` flow.
 */

import { createAuthedClient } from "@/lib/server/supabase";
import { fail, ok, readJson } from "@/lib/server/api";
import { getConfigSafe } from "@/lib/server/config";
import { resetPasswordSchema, fieldErrorsFrom } from "@/lib/auth/schemas";


export async function POST(request: Request) {
  const config = getConfigSafe();
  if (!config.supabase) {
    return fail("not_connected", "Authentication is not connected on this deployment.");
  }

  const { body, parseError } = await readJson(request);
  if (parseError || !body) {
    return fail("validation", "The request could not be read.");
  }

  const parsed = resetPasswordSchema.safeParse(body);
  if (!parsed.success) {
    return fail("validation", "Please check the form and try again.", {
      fieldErrors: fieldErrorsFrom(parsed.error),
    });
  }

  const { token, password, confirmPassword, captchaToken } = parsed.data;

  if (confirmPassword !== undefined && confirmPassword !== "" && confirmPassword !== password) {
    return fail("validation", "The passwords do not match.", {
      fieldErrors: { confirmPassword: "The passwords do not match." },
    });
  }

  if (captchaToken) {
    const captchaOk = await verifyTurnstile(captchaToken);
    if (!captchaOk) {
      return fail("captcha_failed", "Please complete the security check and try again.");
    }
  }

  const { client } = await createAuthedClient();

  // Step 1: exchange the recovery token_hash for a session.
  if (!token) {
    return fail("invalid_or_expired", "That link has expired or is no longer valid.");
  }

  const { data: recoveryData, error: recoveryError } = await client.auth.verifyOtp({
    token_hash: token,
    type: "recovery",
  });

  if (recoveryError || !recoveryData.session) {
    return fail("invalid_or_expired", "That link has expired or is no longer valid.");
  }

  // Step 2: set the new password within that session.
  const { error: updateError } = await client.auth.updateUser({ password });

  if (updateError) {
    const code = updateError.code ?? "";
    if (code === "weak_password") {
      return fail("weak_password", "That password doesn't meet the requirements.");
    }
    return fail("server_error", "Something went wrong while updating the password.");
  }

  return ok({ redirectTo: "/login?reset=done" });
}

async function verifyTurnstile(token: string): Promise<boolean> {
  const config = getConfigSafe();
  if (!config.turnstile) return true;
  try {
    const res = await fetch(
      "https://challenges.cloudflare.com/turnstile/v0/siteverify",
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          secret: process.env.NEXT_PUBLIC_TURNSTILE_SECRET_KEY || "",
          response: token,
        }),
      },
    );
    const data = (await res.json()) as { success?: boolean };
    return data.success === true;
  } catch {
    return false;
  }
}

/**
 * POST /api/auth/signup
 *
 * Creates a Supabase Auth account and a matching profile + wallet row
 * (via the trigger in migration 012). Email confirmation is always required
 * by the contract — `requiresVerification` is true whenever confirmations
 * are enabled (the default), never false.
 *
 * See docs/AUTH_CONTRACT.md §3.
 */

import { createAuthedClient, createServiceClient } from "@/lib/server/supabase";
import { fail, ok, readJson, maskEmail } from "@/lib/server/api";
import { getConfigSafe } from "@/lib/server/config";
import { signupSchema, fieldErrorsFrom } from "@/lib/auth/schemas";
import { resolveRedirect } from "@/lib/auth/redirects";


export async function POST(request: Request) {
  const config = getConfigSafe();
  if (!config.supabase) {
    return fail("not_connected", "Authentication is not connected on this deployment.");
  }

  const { body, parseError } = await readJson(request);
  if (parseError || !body) {
    return fail("validation", "The request could not be read.");
  }

  const parsed = signupSchema.safeParse(body);
  if (!parsed.success) {
    return fail("validation", "Please check the form and try again.", {
      fieldErrors: fieldErrorsFrom(parsed.error),
    });
  }

  const { client } = await createAuthedClient();
  const {
    fullName,
    email,
    password,
    confirmPassword,
    businessName,
    businessType,
    captchaToken,
  } = parsed.data;

  if (confirmPassword !== undefined && confirmPassword !== "" && confirmPassword !== password) {
    return fail("validation", "The passwords do not match.", {
      fieldErrors: { confirmPassword: "The passwords do not match." },
    });
  }

  // Turnstile captcha (only when configured).
  if (captchaToken) {
    const captchaOk = await verifyTurnstile(captchaToken);
    if (!captchaOk) {
      return fail("captcha_failed", "Please complete the security check and try again.");
    }
  }

  const { data, error } = await client.auth.signUp({
    email,
    password,
    options: {
      emailRedirectTo: `${config.appUrl}/auth/callback`,
      data: {
        full_name: fullName,
        business_name: businessName || null,
        business_type: businessType || null,
      },
    },
  });

  if (error) {
    return mapSignUpError(error);
  }

  // Profile + wallet are created by the trigger in migration 012.
  if (data.user) {
    const svc = createServiceClient();
    if (svc) {
      // Backfill profile fields the trigger does not set.
      await svc.from("profiles").upsert(
        {
          user_id: data.user.id,
          full_name: fullName,
          email: data.user.email,
          email_verified_at: data.user.email_confirmed_at ?? null,
        },
        { onConflict: "user_id" },
      );
    }
  }

  return ok({
    requiresVerification: true,
    maskedEmail: maskEmail(email),
    next: resolveRedirect(undefined),
  });
}

function mapSignUpError(error: { code?: string; status?: number; message: string }) {
  const code = error.code ?? "";
  const status = error.status ?? 0;

  if (status === 429 || code === "over_request_rate_limit") {
    return fail("rate_limited", "You've made too many requests. Try again in a moment.", {
      retryAfterSeconds: 60,
    });
  }
  if (code === "email_exists" || code === "user_already_exists" || status === 409) {
    return fail("email_exists", "If an account already exists for that email, sign in instead.");
  }
  if (code === "weak_password") {
    return fail("weak_password", "That password doesn't meet the requirements.");
  }
  if (code === "email_address_invalid" || code === "email_invalid") {
    return fail("email_address_invalid", "Please enter a valid email address.");
  }
  if (code === "signup_disabled" || status === 403) {
    return fail("signup_disabled", "New accounts are not open right now. Please try again later.");
  }
  return fail("server_error", "Something went wrong while creating your account.");
}

async function verifyTurnstile(token: string): Promise<boolean> {
  const config = getConfigSafe();
  if (!config.turnstile) return true; // no captcha configured → skip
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

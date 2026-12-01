/**
 * POST /api/auth/login
 *
 * Verifies credentials against Supabase Auth. The response never distinguishes
 * "unknown email" from "wrong password" — both return `invalid_credentials`
 * with an identical message, so the route cannot be used to enumerate accounts.
 *
 * See docs/AUTH_CONTRACT.md §3.
 */

import { createAuthedClient } from "@/lib/server/supabase";
import { fail, ok, readJson } from "@/lib/server/api";
import { getConfigSafe } from "@/lib/server/config";
import { loginSchema, fieldErrorsFrom } from "@/lib/auth/schemas";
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

  const parsed = loginSchema.safeParse(body);
  if (!parsed.success) {
    return fail("validation", "Please check the form and try again.", {
      fieldErrors: fieldErrorsFrom(parsed.error),
    });
  }

  const { email, password, captchaToken } = parsed.data;

  if (captchaToken) {
    const captchaOk = await verifyTurnstile(captchaToken);
    if (!captchaOk) {
      return fail("captcha_failed", "Please complete the security check and try again.");
    }
  }

  const { client } = await createAuthedClient();
  const { data, error } = await client.auth.signInWithPassword({
    email,
    password,
  });

  if (error) {
    return mapLoginError(error);
  }

  if (data.user && !data.user.email_confirmed_at) {
    return fail("email_not_confirmed", "Verify your email to continue.", {
      status: 403,
    });
  }

  return ok({ redirectTo: resolveRedirect(undefined) });
}

function mapLoginError(error: { code?: string; status?: number; message: string }) {
  const code = error.code ?? "";
  const status = error.status ?? 0;

  if (status === 429 || code === "over_request_rate_limit") {
    return fail("rate_limited", "You've made too many requests. Try again in a moment.", {
      retryAfterSeconds: 60,
    });
  }
  if (code === "email_not_confirmed" || code === "email_not_verified") {
    return fail("email_not_confirmed", "Verify your email to continue.");
  }
  if (code === "user_banned" || code === "user_disabled") {
    return fail("forbidden", "This account is not allowed to sign in.");
  }
  if (code === "signup_disabled" || status === 403) {
    return fail("signup_disabled", "New accounts are not open right now. Please try again later.");
  }
  // Unknown email, wrong password, and malformed credentials all share one
  // message — the route must not reveal which account exists.
  return fail("invalid_credentials", "That email and password do not match. Check them and try again.");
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

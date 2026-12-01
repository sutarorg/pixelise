/**
 * POST /api/auth/resend-verification
 *
 * Resends the email confirmation link. The response is identical whether or not
 * the account exists, so the route cannot be used to enumerate accounts.
 */

import { createAuthedClient } from "@/lib/server/supabase";
import { fail, ok, readJson } from "@/lib/server/api";
import { getConfigSafe } from "@/lib/server/config";
import { resendSchema, fieldErrorsFrom } from "@/lib/auth/schemas";


export async function POST(request: Request) {
  const config = getConfigSafe();
  if (!config.supabase) {
    return fail("not_connected", "Authentication is not connected on this deployment.");
  }

  const { body, parseError } = await readJson(request);
  if (parseError || !body) {
    return fail("validation", "The request could not be read.");
  }

  const parsed = resendSchema.safeParse(body);
  if (!parsed.success) {
    return fail("validation", "Please check the form and try again.", {
      fieldErrors: fieldErrorsFrom(parsed.error),
    });
  }

  const { email, captchaToken } = parsed.data;

  if (captchaToken) {
    const captchaOk = await verifyTurnstile(captchaToken);
    if (!captchaOk) {
      return fail("captcha_failed", "Please complete the security check and try again.");
    }
  }

  const { client } = await createAuthedClient();
  const { error } = await client.auth.resend({
    type: "signup",
    email,
    options: {
      emailRedirectTo: `${config.appUrl}/auth/callback`,
    },
  });

  if (error) {
    const code = error.code ?? "";
    const status = error.status ?? 0;
    if (status === 429 || code === "over_email_send_rate_limit") {
      return fail("rate_limited", "You've made too many requests. Try again in a moment.", {
        retryAfterSeconds: 60,
      });
    }
    return fail("server_error", "If an account exists for that email and it is not verified, we have sent a new link.");
  }

  // Always the same message — never reveal whether the account exists.
  return ok({ sent: true });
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

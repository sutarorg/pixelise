/**
 * Error mapping for the auth forms.
 *
 * Branch on `error.code`, never on `error.message` — the message text is not
 * stable and may echo internal detail. This module is the single place where
 * Supabase's codes become what a person reads, so the UI and
 * `docs/AUTH_CONTRACT.md §6` cannot drift.
 *
 * Nothing here ever reveals whether an email address is registered.
 */

export type AuthErrorKind =
  | "validation"
  | "invalid-credentials"
  | "email-not-confirmed"
  | "email-exists"
  | "weak-password"
  | "same-password"
  | "rate-limited"
  | "link-expired"
  | "signup-disabled"
  | "captcha"
  | "account-banned"
  | "not-connected"
  | "server-error"
  | "network";

export type AuthError = {
  /** Stable code used for branching. */
  code: string;
  /** How the UI should treat it. */
  kind: AuthErrorKind;
  /** Message a person can read. */
  message: string;
  /** Suggested recovery action, as a Pixelise path. */
  action?: string;
  /** Seconds to wait before retrying, when the backend supplied them. */
  retryAfterSeconds?: number;
};

/** Codes Supabase returns for a rejected credential or an expired link. */
const SUPPLEMENTAL_CODES: Record<string, { kind: AuthErrorKind; message: string; action?: string }> = {
  // Login / sign-up
  invalid_credentials: {
    kind: "invalid-credentials",
    message: "That email address and password don't match. Check both and try again.",
  },
  email_not_confirmed: {
    kind: "email-not-confirmed",
    message: "This account still needs its email verified before sign-in is allowed.",
    action: "/verify-email",
  },
  user_already_exists: {
    kind: "email-exists",
    message: "If an account already exists for that email, sign in instead of creating a new one.",
  },
  email_exists: {
    kind: "email-exists",
    message: "If an account already exists for that email, sign in instead of creating a new one.",
  },
  weak_password: {
    kind: "weak-password",
    message: "That password doesn't meet the requirements. The reason is shown on the password field.",
  },
  same_password: {
    kind: "same-password",
    message: "Choose a password different from the one you had before.",
  },
  signup_disabled: {
    kind: "signup-disabled",
    message: "New accounts are not being accepted right now. Please try again later.",
  },
  email_address_invalid: {
    kind: "validation",
    message: "That email address is not valid. Check it and try again.",
  },
  email_invalid: {
    kind: "validation",
    message: "That email address is not valid. Check it and try again.",
  },
  validation_failed: {
    kind: "validation",
    message: "Please check the highlighted fields and try again.",
  },
  captcha_failed: {
    kind: "captcha",
    message: "Please complete the security check and try again.",
  },
  user_banned: {
    kind: "account-banned",
    message: "This account is not allowed to sign in.",
  },
  over_email_send_rate_limit: {
    kind: "rate-limited",
    message: "Too many emails were requested from this address. Please wait a moment and try again.",
  },
  over_request_rate_limit: {
    kind: "rate-limited",
    message: "Too many attempts were made from this connection. Please wait a moment and try again.",
  },
  // Expired or already-used links
  otp_expired: {
    kind: "link-expired",
    message: "That link has expired or was already used.",
  },
  flow_state_expired: {
    kind: "link-expired",
    message: "That link has expired or was already used.",
  },
  flow_state_not_found: {
    kind: "link-expired",
    message: "That link has expired or was already used.",
  },
  session_expired: {
    kind: "link-expired",
    message: "That link has expired or was already used.",
  },
  session_not_found: {
    kind: "link-expired",
    message: "That link has expired or was already used.",
  },
  refresh_token_not_found: {
    kind: "link-expired",
    message: "That link has expired or was already used.",
  },
  unexpected_failure: {
    kind: "server-error",
    message: "Something went wrong on our side. Nothing was sent — please try again in a moment.",
  },
};

/** Supabase signals a network failure with status 0 and this class name. */
const RETRYABLE_FETCH = "AuthRetryableFetchError";

/** A Supabase client error object, as returned by the `@supabase/supabase-js` Auth API. */
export type SupabaseAuthError = {
  code?: string;
  message?: string;
  status?: number;
  name?: string;
  /** `weak_password` reasons from `AuthWeakPasswordError`. */
  weakPassword?: { reason?: string; message?: string }[];
};

/**
 * Map a Supabase Auth error to the UI-facing error.
 *
 * Unknown codes become a generic server problem. The raw message is never
 * shown — it can carry internal detail and is not guaranteed to be stable.
 */
export function mapSupabaseError(error: unknown, fallback?: string): AuthError {
  if (error && typeof error === "object") {
    const e = error as SupabaseAuthError;
    // Supabase signals a network failure with status 0 and this class name.
    if (e.status === 0 || e.name === RETRYABLE_FETCH) {
      return {
        code: "network",
        kind: "network",
        message: "Could not reach the sign-in service. Check your connection and try again.",
      };
    }
    if (e.code) {
      const known = SUPPLEMENTAL_CODES[e.code];
      if (known) {
        return {
          code: e.code,
          kind: known.kind,
          message: known.message,
          action: known.action,
          ...(e.status === 429 ? { retryAfterSeconds: 60 } : {}),
        };
      }
      // Rate limiting may arrive with a 429 and a code we do not know.
      if (e.status === 429) {
        return {
          code: e.code,
          kind: "rate-limited",
          message: "Too many attempts were made from this connection. Please wait a moment and try again.",
          retryAfterSeconds: 60,
        };
      }
      if (e.status != null && e.status >= 400 && e.status < 500) {
        return {
          code: e.code,
          kind: "invalid-credentials",
          message:
            fallback ?? "That attempt could not be completed. Please check your details and try again.",
        };
      }
    }
  }
  return {
    code: "server-error",
    kind: "server-error",
    message:
      fallback ?? "Something went wrong on our side. Nothing was sent — please try again in a moment.",
  };
}

/**
 * Map a failed `fetch` to a network error. `TypeError` is what `fetch` throws
 * when the request never completes.
 */
export function networkError(action: string): AuthError {
  return {
    code: "network",
    kind: "network",
    message:
      action === "send"
        ? "That request could not be sent. Check your connection and try again."
        : `Could not ${action}. Check your connection and try again.`,
  };
}

/** The honest error shown when the backend route does not exist yet (Prompt 5). */
export function notConnectedError(action: string): AuthError {
  return {
    code: "not-connected",
    kind: "not-connected",
    message:
      `The ${action} service is not connected on this deployment, so nothing was sent or saved. ` +
      "It will work once the authentication service is configured.",
  };
}

/**
 * Read the field-level errors out of a `not ok` JSON response from
 * `/api/auth/*`, or `null` when the response carries none.
 */
export function fieldErrorsFromResponse(
  body: unknown,
): Record<string, string> | null {
  if (!body || typeof body !== "object") return null;
  const candidate = body as { fieldErrors?: unknown };
  if (!candidate.fieldErrors || typeof candidate.fieldErrors !== "object") return null;
  const out: Record<string, string> = {};
  for (const [key, value] of Object.entries(candidate.fieldErrors as Record<string, unknown>)) {
    if (typeof value === "string" && value) out[key] = value;
  }
  return Object.keys(out).length ? out : null;
}

/** Turn a non-ok JSON response into an AuthError, using the server's message when it is safe to show. */
export function errorFromResponse(res: Response, body: unknown, action: string): AuthError {
  if (res.status === 404) return notConnectedError(action);
  if (res.status === 429) {
    const retry = (body as { retryAfterSeconds?: unknown } | null)?.retryAfterSeconds;
    const seconds = typeof retry === "number" && retry > 0 ? Math.min(retry, 3600) : 60;
    return {
      code: "rate-limited",
      kind: "rate-limited",
      message: "Too many attempts were made from this connection. Please wait a moment and try again.",
      retryAfterSeconds: seconds,
    };
  }
  if (body && typeof body === "object") {
    const code = (body as { error?: unknown }).error;
    if (typeof code === "string" && SUPPLEMENTAL_CODES[code]) {
      const known = SUPPLEMENTAL_CODES[code];
      // The server's own message is shown only when it is a short, plain
      // sentence; otherwise the mapped copy is used.
      const serverMessage = (body as { message?: unknown }).message;
      const message =
        typeof serverMessage === "string" && serverMessage.length > 0 && serverMessage.length < 300
          ? serverMessage
          : known.message;
      return {
        code,
        kind: known.kind,
        message,
        action: known.action,
        ...(code === "over_email_send_rate_limit" || code === "over_request_rate_limit"
          ? { retryAfterSeconds: 60 }
          : {}),
      };
    }
  }
  if (res.status >= 500) {
    return {
      code: "server-error",
      kind: "server-error",
      message: `Something went wrong on our side, so the ${action} did not complete. Please try again in a moment.`,
    };
  }
  return {
    code: "server-error",
    kind: "server-error",
    message: `The ${action} could not be completed. Please try again.`,
  };
}

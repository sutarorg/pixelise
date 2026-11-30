"use client";

/**
 * Typed client for the `/api/auth/*` routes.
 *
 * Every function returns a result object and never throws for an expected
 * failure. **Nothing here simulates success.** When the route does not exist
 * yet (Prompt 5), the call reports `notConnected` and the caller shows the
 * honest "not connected" message — no fallback to a demo success.
 *
 * Passwords are only ever in the request body, which goes to the site's own
 * route over HTTPS. They are never logged, never stored, and never put in a
 * URL, query string or analytics event.
 *
 * See docs/AUTH_CONTRACT.md §3.
 */

import {
  errorFromResponse,
  fieldErrorsFromResponse,
  notConnectedError,
  networkError,
  type AuthError,
} from "./errors";
import {
  type ForgotPasswordPayload,
  type LoginPayload,
  type ResendPayload,
  type ResetPasswordPayload,
  type SignupPayload,
} from "./schemas";

export type AuthResult<T> =
  | { ok: true; data: T }
  | { ok: false; error: AuthError; fieldErrors?: Record<string, string> };

const JSON_HEADERS = { "Content-Type": "application/json", Accept: "application/json" } as const;

async function post<T>(path: string, body: unknown, action: string): Promise<AuthResult<T>> {
  let res: Response;
  try {
    res = await fetch(path, { method: "POST", headers: JSON_HEADERS, body: JSON.stringify(body) });
  } catch {
    // `fetch` threw: nothing was delivered.
    return { ok: false, error: networkError(action) };
  }

  let parsed: unknown = null;
  try {
    parsed = await res.json();
  } catch {
    parsed = null;
  }

  if (res.ok && parsed && typeof parsed === "object" && (parsed as { ok?: unknown }).ok === true) {
    return { ok: true, data: parsed as T };
  }

  const fieldErrors = fieldErrorsFromResponse(parsed);
  return { ok: false, error: errorFromResponse(res, parsed, action), ...(fieldErrors ? { fieldErrors } : {}) };
}

/** POST /api/auth/signup. */
export async function signUp(payload: SignupPayload): Promise<AuthResult<SignupResult>> {
  return post<SignupResult>("/api/auth/signup", payload, "sign-up");
}

/** POST /api/auth/login. */
export async function signIn(payload: LoginPayload): Promise<AuthResult<LoginResult>> {
  return post<LoginResult>("/api/auth/login", payload, "sign in");
}

/** POST /api/auth/resend-verification. */
export async function resendVerification(payload: ResendPayload): Promise<AuthResult<ResendResult>> {
  return post<ResendResult>("/api/auth/resend-verification", payload, "verification email");
}

/** POST /api/auth/forgot-password. */
export async function forgotPassword(payload: ForgotPasswordPayload): Promise<AuthResult<ForgotResult>> {
  return post<ForgotResult>("/api/auth/forgot-password", payload, "password reset email");
}

/** POST /api/auth/reset-password. */
export async function resetPassword(payload: ResetPasswordPayload): Promise<AuthResult<ResetResult>> {
  return post<ResetResult>("/api/auth/reset-password", payload, "password reset");
}

/** POST /api/auth/logout. */
export async function signOut(): Promise<AuthResult<LogoutResult>> {
  return post<LogoutResult>("/api/auth/logout", {}, "sign out");
}

/**
 * GET /api/auth/session — reads the current session without creating one.
 * Used only to show an "already signed in" state.
 */
export async function getSession(): Promise<AuthResult<SessionResult>> {
  try {
    const res = await fetch("/api/auth/session", { headers: { Accept: "application/json" } });
    if (res.status === 404) return { ok: false, error: notConnectedError("session") };
    const parsed = (await res.json().catch(() => null)) as { ok?: unknown } | null;
    if (res.ok && parsed && parsed.ok === true) {
      return { ok: true, data: parsed as SessionResult };
    }
    return {
      ok: false,
      error: errorFromResponse(res, parsed, "session read"),
    };
  } catch {
    return { ok: false, error: networkError("read the session") };
  }
}

export type SignupResult = {
  requiresVerification: true;
  maskedEmail: string;
  next: string;
};

export type LoginResult = {
  redirectTo: string;
};

export type ResendResult = { sent: true };

export type ForgotResult = { sent: true };

export type ResetResult = {
  redirectTo: string;
};

export type LogoutResult = {
  redirectTo: string;
};

export type SessionResult = {
  authenticated: boolean;
  user?: { id: string; email?: string };
  next?: string;
};

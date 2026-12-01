/**
 * Shared server-side API response helpers.
 *
 * Every `/api/*` route uses the same envelope:
 *   success: { ok: true, ...payload }
 *   failure: { ok: false, error, message?, fieldErrors?, ...extras }
 *
 * These helpers centralise status-code / error-code mapping so routes stay
 * consistent with the frozen frontend contracts.
 */

import { NextResponse } from "next/server";

export type ApiErrorCode =
  | "validation"
  | "not_found"
  | "forbidden"
  | "conflict"
  | "insufficient_credits"
  | "rate_limited"
  | "email_exists"
  | "invalid_credentials"
  | "email_not_confirmed"
  | "weak_password"
  | "same_password"
  | "invalid_or_expired"
  | "signup_disabled"
  | "captcha_failed"
  | "email_address_invalid"
  | "not_connected"
  | "unavailable"
  | "server_error"
  | "network";

export function ok<T extends Record<string, unknown>>(
  payload: T,
  init?: { status?: number; headers?: Record<string, string> },
): NextResponse {
  return NextResponse.json(
    { ok: true, ...payload },
    {
      status: init?.status ?? 200,
      headers: {
        "Cache-Control": "no-store",
        ...(init?.headers ?? {}),
      },
    },
  );
}

export function fail(
  code: ApiErrorCode,
  message: string,
  init?: {
    status?: number;
    fieldErrors?: Partial<Record<string, string>>;
    retryAfterSeconds?: number;
    headers?: Record<string, string>;
  },
): NextResponse {
  const status =
    init?.status ??
    statusForCode(code);
  return NextResponse.json(
    {
      ok: false,
      error: code,
      message,
      ...(init?.fieldErrors ? { fieldErrors: init.fieldErrors } : {}),
      ...(init?.retryAfterSeconds !== undefined
        ? { retryAfterSeconds: init.retryAfterSeconds }
        : {}),
    },
    {
      status,
      headers: {
        "Cache-Control": "no-store",
        ...(init?.headers ?? {}),
      },
    },
  );
}

function statusForCode(code: ApiErrorCode): number {
  switch (code) {
    case "validation":
    case "weak_password":
    case "same_password":
    case "invalid_or_expired":
    case "captcha_failed":
    case "email_address_invalid":
      return 400;
    case "forbidden":
    case "signup_disabled":
    case "email_not_confirmed":
      return 403;
    case "not_found":
      return 404;
    case "conflict":
    case "email_exists":
      return 409;
    case "insufficient_credits":
      return 402;
    case "rate_limited":
      return 429;
    case "invalid_credentials":
      return 401;
    case "not_connected":
    case "unavailable":
      return 503;
    case "network":
      return 504;
    default:
      return 500;
  }
}

/** Safe parse of a JSON request body. */
export async function readJson<T = unknown>(
  request: Request,
): Promise<{ body: T | null; parseError: boolean }> {
  try {
    const body = await request.json();
    return { body: body as T, parseError: false };
  } catch {
    return { body: null, parseError: true };
  }
}

/** Mask an email for safe display: `a***@example.com`. */
export function maskEmail(email: string): string {
  const at = email.indexOf("@");
  if (at <= 1) return "*".repeat(Math.max(email.length - 1, 3)) + "@" + email.slice(at + 1);
  const local = email.slice(0, at);
  const domain = email.slice(at);
  return local.slice(0, 1) + "***" + domain;
}

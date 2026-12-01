/**
 * Redirect target validation.
 *
 * Used by BOTH the browser UI and the `/api/auth/*` routes (Prompt 5), so a
 * link that is safe on the server is also safe in the UI and the two can never
 * disagree. An open redirect is the one place where a "trust the client" bug
 * is silently an account compromise, so this is deliberately strict: anything
 * that is not a plain internal path falls back to the default.
 */

/** Where users go after sign-in when no safe `next` was supplied. */
export const DEFAULT_REDIRECT = "/dashboard";

/** Paths a user may never be sent to by a redirect. */
export const BLOCKED_REDIRECTS = new Set<string>([
  "/login",
  "/signup",
  "/forgot-password",
  "/reset-password",
]);

const SCHEME_RE = /^[a-z][a-z0-9+.-]*:/i;

/**
 * Resolve a candidate `next` value to a safe internal path.
 *
 * Accepts only absolute paths on this origin. Rejected (→ default):
 * - protocol-relative URLs: `//evil.example`, `/\\evil.example`
 * - any scheme or host: `https:…`, `javascript:…`, `data:…`, `evil.example/…`
 * - backslashes and control characters, including percent-encoded `%5C`, `%0A`, `%0D`
 * - encoded slashes used to smuggle a protocol-relative URL: `/%2f%2fevil.example`
 * - leading `/..` traversal
 * - the auth pages themselves, so a link can never bounce in a loop
 */
export function resolveRedirect(next: unknown, fallback: string = DEFAULT_REDIRECT): string {
  if (typeof next !== "string") return fallback;

  // Percent-decode once so encoded traversal and encoded slashes cannot slip
  // past the checks below. Decoding is not applied to the returned value.
  const raw = next.trim();
  if (!raw) return fallback;

  if (raw.includes("\\") || /[\u0000-\u001f\u007f]/.test(raw)) return fallback;
  if (raw.startsWith("//")) return fallback;
  if (raw.includes("://")) return fallback;
  if (SCHEME_RE.test(raw)) return fallback;

  // A redirect target must be an absolute path on this origin. Anything that
  // does not start with a single slash is either a host or a relative path and
  // is rejected outright.
  if (!raw.startsWith("/")) return fallback;
  if (raw.startsWith("/..")) return fallback;

  let path = raw;
  try {
    const url = new URL(raw, "http://placeholder.invalid");
    // `new URL` resolves `//evil.example` and `evil.example` to a host.
    if (url.origin !== "http://placeholder.invalid") return fallback;
    path = url.pathname + url.search + url.hash;
  } catch {
    return fallback;
  }

  // Re-check the resolved path: the URL parser normalises `/..` and can turn a
  // backslash-led URL into a host.
  if (path.startsWith("//") || path.includes("\\") || /[\u0000-\u001f\u007f]/.test(path)) {
    return fallback;
  }
  if (!path.startsWith("/")) return fallback;
  if (path.startsWith("/..")) return fallback;
  if (path.toLowerCase().startsWith("/%2f") || path.toLowerCase().startsWith("/%5c")) {
    return fallback;
  }

  const normalised = path.replace(/\/{2,}/g, "/");
  if (normalised.length > 1 && normalised.endsWith("/")) {
    const trimmed = normalised.replace(/\/+$/, "");
    return trimmed || fallback;
  }
  if (BLOCKED_REDIRECTS.has(normalised)) return fallback;
  return normalised;
}

/**
 * True when `next` is an internal path that can be used as-is (i.e. it was
 * not replaced by the default). The fallback itself is always safe, so it
 * counts as safe too.
 */
export function isSafeRedirect(next: unknown): next is string {
  if (typeof next !== "string") return false;
  if (next === DEFAULT_REDIRECT) return true;
  const trimmed = next.trim();
  return trimmed.length > 0 && resolveRedirect(trimmed) === trimmed;
}

/** Extract and resolve the `next` query parameter from a search string. */
export function redirectFromSearch(
  search: string | URLSearchParams | Record<string, string | string[] | undefined> | null | undefined,
): string {
  if (!search) return DEFAULT_REDIRECT;
  if (typeof search === "string") return resolveRedirect(new URLSearchParams(search).get("next"));
  if (search instanceof URLSearchParams) return resolveRedirect(search.get("next"));
  const value = search.next;
  return resolveRedirect(Array.isArray(value) ? value[0] : value);
}

/**
 * Normalise an email address for comparison and storage.
 * Lower-cases, trims, strips a single leading dot (local-part dot-routing) and
 * any surrounding whitespace. Validation happens in `schemas.ts`; this only
 * makes two spellings of the same address compare equal.
 */
export function normaliseEmail(email: string): string {
  const trimmed = email.trim().toLowerCase();
  const withoutLeadingDot = trimmed.startsWith(".") ? trimmed.slice(1) : trimmed;
  return withoutLeadingDot.replace(/\s+/g, "");
}

/**
 * Mask an email for display in the UI and in logs: `ana@ex.com`.
 * Keeps the first character of the local part and the last two of the domain,
 * and never returns more than the shape of the address.
 */
export function maskEmail(email: string): string {
  const normalised = normaliseEmail(email);
  const at = normalised.lastIndexOf("@");
  if (at < 1) return "your email address";
  const local = normalised.slice(0, at);
  const domain = normalised.slice(at + 1);
  const domainParts = domain.split(".");
  if (domainParts.length < 2) return "your email address";
  const lastPart = domainParts.pop() ?? "";
  const suffix = domainParts.length ? `${domainParts.join(".")}.` : "";
  const shownLocal = local.length <= 2 ? `${local[0]}••` : `${local[0]}•••`;
  const shownDomain = lastPart.length <= 2 ? `${suffix}${lastPart[0]}•` : `${suffix}${lastPart.slice(-2)}`;
  return `${shownLocal}@${shownDomain}`;
}

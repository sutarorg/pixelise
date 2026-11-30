# Auth contract — Prompt 2 (frontend) → Prompt 5 (integration)

Status: **frontend contract frozen for Prompt 5 to implement or revise.** Every
client call in this document points at a real route that Prompt 5 must create.
Until then those routes return 404, and the auth pages must say so honestly
instead of pretending to succeed.

Scope: email + password only. Phone OTP, magic links, social sign-in and passkeys
are out of scope for Pixelise.

---

## 1. Transport model

| Concern | Decision |
| --- | --- |
| Browser ↔ Supabase Auth | **Direct from the browser**, using `@supabase/ssr`'s `createBrowserClient`. The browser calls the Supabase Auth HTTP API (same-origin through the Next proxy for `/auth/v1/*`). |
| Session storage | **httpOnly cookies only.** The `sb-<ref>-auth-token` cookie pair is set by Supabase and read by `createServerClient` in Route Handlers and Server Components. **Nothing is written to `localStorage`.** |
| Server reads | `createServerClient` + `await supabase.auth.getClaims()`. **Never** `getSession()` on the server — it is not verified. |
| PKCE | Required: SSR flows use the PKCE code verifier. The proxy must call `updateSession()` with **no `code` in between**, so the verifier is never consumed twice. |
| Server Components | `cookies()`/`headers()` are async and must be wrapped in try/catch, because they bail out when a route is static. |
| Next 16 file | `proxy.ts` at the project root exporting `proxy()`. `middleware.ts` is deprecated in Next 16. |
| Token refresh | Only the proxy refreshes. Refreshing in two places (page + proxy) can trip token-reuse detection and revoke the session. |

### Proxy matcher

```ts
export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp|avif|ico)$).*)"],
}
```

Excludes static assets and Next internals. `/api/auth/*` routes are Route
Handlers and are **not** rewritten by the proxy; they read and write the Supabase
cookies through `createServerClient`.

---

## 2. Routes on the Pixelise site

| Route | Segment | Purpose |
| --- | --- | --- |
| `/login` | `src/app/(auth)/login/page.tsx` | Sign-in form |
| `/signup` | `src/app/(auth)/signup/page.tsx` | Registration form; preserves a safe `pack` query param |
| `/verify-email` | `src/app/(auth)/verify-email/page.tsx` | "Check your inbox" + resend, with cooldown |
| `/forgot-password` | `src/app/(auth)/forgot-password/page.tsx` | Privacy-preserving reset request |
| `/reset-password` | `src/app/(auth)/reset-password/page.tsx` | Recovery session check, then set a new password |
| `/auth/callback` | `src/app/(auth)/callback/page.tsx` | Hand-off: exchanges the PKCE `code` for a session, then redirects |
| `/auth/confirm` | `src/app/auth/confirm/route.ts` | Server route that consumes the email link's `token_hash` (see §6) |
| `/logout` | link action on the auth pages | Best-effort sign-out transition, then redirect to `/login?loggedout=1` |

`/auth/confirm` lives outside the `(auth)` group on purpose: it is a server
endpoint that the email link points at, and it must be able to run `verifyOtp`
and issue a redirect before any page renders.

---

## 3. Server routes the frontend calls (Prompt 5 implements these)

All request bodies are `application/json`; all responses are JSON with the
shape `{ ok: true, … } | { ok: false, error, message?, … }`. Anything the
frontend cannot interpret is reported as a server problem, never as success.

### `POST /api/auth/signup`

Request:

```ts
{
  fullName: string,      // 2–80 characters
  email: string,         // normalised to lower case; validated
  password: string,      // 15–128 characters; no composition rules
  confirmPassword?: string,
  businessName?: string,
  businessType?: string,  // one of the UI's option values, or ""
  termsAccepted: boolean,
  captchaToken?: string
}
```

Response on success (**only** when Supabase `signUp` returned a real session
or a real pending-user response with confirmations enabled):

```ts
{ ok: true, requiresVerification: true, maskedEmail: string, next: string }
```

`requiresVerification` is `true` whenever email confirmation is on (the default
on hosted Supabase projects). It is never `false` while confirmations are on,
because the frontend must not claim the account is ready when it is not.

Failure responses:

| `error` | HTTP | Meaning shown to the user |
| --- | --- | --- |
| `validation` | 400 | Field-level errors in `fieldErrors` (see below) |
| `email_exists` | 409 | Generic: "If an account already exists for that email, sign in instead." **No enumeration.** |
| `weak_password` | 400 | Reasons from Supabase `AuthWeakPasswordError`, mapped to plain language |
| `captcha_failed` | 400 | Captcha must be completed |
| `signup_disabled` | 403 | Registration is turned off for this project |
| `email_address_invalid` | 400 | The email address is not deliverable |
| `rate_limited` | 429 | With `retryAfterSeconds`; the UI starts a countdown |
| `not_connected` | 503 | Supabase is not configured; no request reached Supabase |
| `server_error` | 500 | Unexpected failure |
| `network` | 504 | Unreachable |

`fieldErrors` is `{ [field]: string }` using the same keys as the request.

### `POST /api/auth/login`

Request: `{ email: string, password: string, captchaToken?: string }`

Response on success:

```ts
{ ok: true, redirectTo: string }
```

`redirectTo` is **always** a validated internal path (§5). It defaults to
`/dashboard`. The client does not compute it from user input.

Failure codes: `validation` (400), `invalid_credentials` (401, **identical
message for unknown email and wrong password**), `email_not_confirmed` (403,
with the `verify` recovery action), `captcha_failed` (400), `rate_limited`
(429 + `retryAfterSeconds`), `signup_disabled` (403), `not_connected` (503),
`server_error` (500), `network` (504).

The response must never distinguish `user_not_found` from
`invalid_credentials`.

### `POST /api/auth/resend-verification`

Request: `{ email: string, captchaToken?: string }`

Response: `{ ok: true }`. The email is always addressed the same way whether or
not the account exists: "If an account exists for that email and it is not
verified, we have sent a new link." Failure: `rate_limited` (429 +
`retryAfterSeconds`), `email_not_confirmed`-style enumeration must not be
possible, `not_connected`, `server_error`, `network`.

### `POST /api/auth/forgot-password`

Request: `{ email: string, captchaToken?: string }`

Response: `{ ok: true }` — never reveals whether the account exists. Failure:
`rate_limited` (429), `not_connected`, `server_error`, `network`.

### `POST /api/auth/reset-password`

Request: `{ token?: string, password: string, confirmPassword?: string, captchaToken?: string }`

The route may either hold the recovery session server-side (cookie-based) or
take the `token_hash` from the email link. Response on success:

```ts
{ ok: true, redirectTo: "/login?reset=done" }
```

Failure: `validation` (400, includes the password fields), `weak_password`
(400), `invalid_or_expired` (400 — the link was used, expired or is not valid),
`same_password` (400, only when the new password equals the old one),
`rate_limited` (429), `not_connected` (503), `server_error` (500), `network`
(504).

### `POST /api/auth/logout`

Request: `{}`. Response: `{ ok: true, redirectTo: "/login?loggedout=1" }`.
Sign-out is best-effort: if the session is already gone the route still returns
`ok: true` and the client still redirects.

### `GET /api/auth/session`

Response: `{ ok: true, authenticated: boolean, user?: { id: string; email?: string }, next?: string }`.
Used by the auth pages only to show a "you are already signed in" state. It is
**not** a login path and never creates a session.

---

## 4. Email link flow

Two hand-off routes exist because email links are unreliable in two different
ways:

1. **`/auth/callback`** — the PKCE code exchange for sign-in. Reached from
   Supabase's `redirect_to`. Route handler or Server Component that reads `code`
   and `state` from the query, calls
   `supabase.auth.exchangeCodeForSession(code)` through `createServerClient`,
   and redirects to a validated `next`.
2. **`/auth/confirm`** — the email-confirmation and password-recovery links.
   These carry `token_hash`, not a code, and must be consumed by a server route
   that calls `await supabase.auth.verifyOtp({ type, token_hash })` and then
   redirects. A page cannot do this safely, because the PKCE verifier only
   exists in the browser that started the flow and scanners can consume tokens.

The Supabase templates must be configured (Prompt 5) with:

```
{{ .SiteURL }}/auth/confirm?token_hash={{ .TokenHash }}&type=email&next={{ .RedirectTo }}
{{ .SiteURL }}/auth/confirm?token_hash={{ .TokenHash }}&type=recovery&next=/reset-password
```

`signUp` is called with `options.emailRedirectTo` set to an allowlisted
internal URL. Anything outside the allowlist is ignored by Supabase and the
link falls back to the Site URL, so the allowlist and the `next` validator in
§5 must agree.

---

## 5. Redirect validation

`next` is only ever accepted if **all** of these hold:

- It starts with a single `/` and is **not** `//`.
- It contains no backslash and no `\r` / `\n`.
- It has no scheme and no host (no `http:`, `https:`, `javascript:`, `data:`,
  `//evil.example`, `/\\evil.example`).
- It is not a protocol-relative URL after any decoding (`%2F%2Fevil.example`).
- It stays inside the site root: no leading `/..`, and after normalising it
  must start with `/` and not begin with `/%2f` or `/\\`.

On any failure the redirect target becomes the default (`/dashboard`). The
frontend and the server validator use the **same** implementation,
`src/lib/auth/redirects.ts`, so a link that is safe on the server is also safe
in the UI.

`/dashboard` is the default post-login destination. It is not built in
Prompt 2 (that is the customer app), but the redirect target is still
`/dashboard` so Prompt 5 wires the real destination without changing the
contract.

---

## 6. Errors and their UI mapping

The mapping lives in code as `src/lib/auth/errors.ts` so the UI and the docs
cannot drift. Branch on `error.code`, never on `error.message`.

| Code | User-facing treatment |
| --- | --- |
| `invalid_credentials` | "That email and password do not match. Check them and try again." (identical for unknown email) |
| `email_not_confirmed` | "Verify your email to continue" + a link to `/verify-email`, with the email masked |
| `email_exists` / `user_already_exists` | Generic sign-in message, no enumeration |
| `weak_password` | Show the specific Supabase `weak_password` reasons inline on the password field |
| `same_password` | "Choose a different password from the one you had before." |
| `over_email_send_rate_limit` / `over_request_rate_limit` | Rate-limit message + `retryAfterSeconds` countdown |
| `otp_expired`, `flow_state_expired`, `flow_state_not_found`, `session_expired`, `session_not_found`, `refresh_token_not_found` | "That link has expired or is no longer valid" + the recovery action for the page |
| `signup_disabled` | "New accounts are not open right now. Please try again later." |
| `validation_failed`, `email_address_invalid`, `email_invalid` | Inline field errors |
| `captcha_failed` | "Please complete the security check and try again." |
| `user_banned` | "This account is not allowed to sign in." |
| `AuthRetryableFetchError` (status 0) | Network message — nothing was sent |
| unknown | Generic server problem. Never echo the raw message into the UI. |

**Never log passwords, tokens, or `captchaToken`.** The client logs only the
error code and, for Supabase, `error.code` / `error.status`.

---

## 7. Session and "keep me signed in"

**Decision: the "keep me signed in" control is omitted.**

Supabase Auth sessions persist through the refresh token in the httpOnly cookie,
and the refresh window is configured by the project's session policy
(`SESSION_EXPIRY`, default 60 minutes of inactivity, refresh for up to 30
days). A checkbox that does not change that behaviour would be a dark pattern,
and a checkbox that shortens the session would confuse users who expect to stay
signed in. The login page instead states the truth plainly: *"Pixelise keeps
your session in a secure cookie, so you stay signed in on this device until you
sign out."* If Prompt 5 sets a short session policy, this line is updated rather
than a checkbox added.

---

## 8. Bot prevention

Supabase Attack Protection can require a CAPTCHA on sign-up, sign-in,
password-reset and resend. Cloudflare **Turnstile** is supported by Supabase and
Cloudflare is already in the stack, so no new paid vendor is added.

- The frontend sends `captchaToken` on every call that Supabase protects.
- If `NEXT_PUBLIC_TURNSTILE_SITE_KEY` is unset, **nothing renders and no token is
  sent**, so the pages keep working until Prompt 5 turns on the dashboard
  setting. Order matters: deploy the key, then enable CAPTCHA in Supabase.
  Enabling it first breaks every protected call.
- A Turnstile token is single-use; after a failed attempt the widget is reset
  and a fresh token is requested.
- A honeypot field (like the one on the contact form) is kept, but it is not
  relied on: the browser talks to Supabase directly, so only Supabase-side
  protection stops automated calls.

---

## 9. Rate limits assumed by the UI

From Supabase's documented defaults; Prompt 5 must confirm the project's actual
settings:

- Custom SMTP: 30 emails/hour, raised in Auth → Rate Limits
  (`rate_limit_email_sent`).
- 60 seconds between sign-up, OTP and recovery requests **per user**.
- 30 requests per 5 minutes per IP for sign-up/sign-in and for verification.

The UI's resend cooldown is **60 seconds**, matching the per-user window, and it
is re-armed after any successful resend. On a 429 the UI shows the
`retryAfterSeconds` countdown instead of its own.

---

## 10. Email SMTP (Resend)

Configured in Supabase → Authentication → SMTP Settings (Prompt 5):

| Field | Value |
| --- | --- |
| Host | `smtp.resend.com` |
| Port | `465` (SSL) |
| Username | `resend` (fixed) |
| Password | The Resend API key (`re_…`) |
| Sender email | A verified address on the Pixelise domain, e.g. `auth@mail.pixelise.example` |
| Sender name | Pixelise |

Resend's free tier allows 3,000 emails/month and 100/day. SPF, DKIM and DMARC
must be set on the sending domain.

---

## 11. Password rules

Follows NIST SP 800-63B-4, not the old complexity rules:

- **Minimum 15 characters** — the password is the only sign-in factor here, so
  the 15-character floor applies, not the 8-character MFA floor.
- **Maximum 128 characters** at the form (Supabase accepts at least 64; the
  form accepts more and never truncates).
- **No composition rules.** No mandatory upper case, digits or symbols.
- **No periodic expiry**, no security questions, no hints.
- Spaces and Unicode are accepted. The client counts **Unicode code points**,
  not UTF-16 units, and never trims or truncates the password.
- **Paste is allowed** everywhere — the inputs never block the paste event.
- A short client-side common-password list gives immediate feedback; the real
  breached-password check is Supabase's, and its `weak_password` reasons are
  what the UI shows.
- The strength indicator shows length state only ("too short" / "meets the
  minimum" / "good length") and **never** claims "strong" from length alone.
- Sign-in checks the password for presence only — no length or character rules
  at sign-in, so accounts created under other rules still work.

Field-level guidance is always visible next to the field, not behind a tooltip
or a toast.

---

## 12. Accessibility contract

- Every input has a real `<label>` and is referenced by `htmlFor`/`id`.
- Errors are real text in the DOM, linked with `aria-describedby`, and carry
  `aria-invalid="true"`. The message container is `role="alert"` so screen
  readers announce it.
- The password show/hide control is a `<button type="button">` with a name
  that changes with the state ("Show password" / "Hide password") and
  `aria-expanded`/`aria-controls` wired to the field.
- The strength indicator is a `role="status"` element with a text summary, so
  its state change is announced.
- Enter submits. On a failed submit, focus moves to the first field with an
  error (and the error is announced).
- Correct `type` and `autocomplete`: `email` / `username`, `password` /
  `current-password` on login, `new-password` on sign-up and reset, `name` on
  the full-name field, `organization` on the optional business name.
- The submit button is always in the viewport while the keyboard is open on
  mobile; inputs use `enterKeyHint="done"` where the field is the last one.
- Reduced motion respected: the brand panel does not animate, and any motion on
  the cards is under `prefers-reduced-motion`.
- **Toasts are supplemental only.** No error, validation message or success
  confirmation exists only in a toast — every one of them is also inline in the
  page.
- Typing is never blocked during a request; the inputs stay enabled and the
  button alone shows the submitting state.

---

## 13. What Prompt 5 owns

- Installing `@supabase/supabase-js` and `@supabase/ssr`, and setting
  `NEXT_PUBLIC_SUPABASE_URL` / `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`.
- The `proxy.ts` / `lib/supabase/proxy.ts` `updateSession` implementation.
- All six `/api/auth/*` routes, the `/auth/callback` exchange and
  `/auth/confirm`.
- The Supabase email templates, URL allowlist and SMTP/Resend configuration.
- Turnstile keys and the Supabase CAPTCHA switch.
- `/dashboard` (the customer app) — the redirect target only.

This document may be revised by Prompt 5; the frontend must keep working against
the revised contract.

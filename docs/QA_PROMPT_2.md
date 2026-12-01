# QA — Prompt 2: authentication frontend

Date: 30 November 2026. Branch: `main`. This document records what was built,
what was tested, and the defects found and fixed. It is appended to, not
replaced by, `QA_PROMPT_1.md`.

## 1. What was built

A frontend-only authentication surface in a new `(auth)` route group, reusing
Prompt 1's palette, type, inputs and focus styles. No backend auth is
implemented — that is Prompt 5. Every call hits a real `/api/auth/*` route that
does not exist yet and reports the honest "not connected" result; nothing
simulates success.

Routes:

| Route | File | Notes |
| --- | --- | --- |
| `/login` | `src/app/(auth)/login/page.tsx` | Email + password, show/hide, forgot link, validated `next` |
| `/signup` | `src/app/(auth)/signup/page.tsx` | Full name, email, password + confirm, optional business fields, terms |
| `/verify-email` | `src/app/(auth)/verify-email/page.tsx` | "Check your inbox", masked email, resend with cooldown |
| `/forgot-password` | `src/app/(auth)/forgot-password/page.tsx` | Privacy-preserving reset request |
| `/reset-password` | `src/app/(auth)/reset-password/page.tsx` | Recovery check, new password, expired state |
| `/auth/callback` | `src/app/auth/callback/page.tsx` | PKCE hand-off (server exchange is Prompt 5) |
| `/auth/confirm` | `src/app/auth/confirm/route.ts` | Email-link hand-off (Prompt 5 replaces the body) |

Libraries in `src/lib/auth/`: `redirects.ts` (safe-redirect validator, email
normalisation, masking), `schemas.ts` (zod), `password.ts` (NIST length-based
guidance), `errors.ts` (code → message mapping), `service.ts` (typed client).

## 2. Static checks

- `tsc --noEmit`: **0 errors**.
- `eslint src tests`: **0 errors, 0 warnings**.
- `next build`: **succeeds**, 32 routes. The auth routes that read query params
  are server-rendered on demand (`export const instant = false`);
  `/forgot-password` is static.

## 3. Unit tests — `tests/auth.test.mjs` (16 tests, all pass)

The auth libraries are TypeScript; Node here cannot import `.ts` directly, so
the tests transpile them with the project's own `typescript` package into a
scratch dir under `node_modules/.cache` and import the result. Coverage:

- **Redirect validator:** keeps `/dashboard`, `/pricing?pack=creator`,
  `/examples#work`; rejects `//evil.example`, `https://…`, `javascript:`,
  `data:`, `evil.example/x`, `/\\evil.example`, `/%2f%2fevil.example`,
  `/%5c%5cevil.example`, backslashes, control characters, `/../etc/passwd`,
  `/..`; falls back on empty/garbage; never returns an auth page (no loop);
  normalises repeated slashes.
- **`redirectFromSearch`:** reads `?next=`, falls back safely.
- **`maskEmail` / `normaliseEmail`:** hides the local part and domain tail;
  lower-cases and trims.
- **Schemas:** 15-character NIST floor enforced on sign-up and reset; no
  composition rules (a long lower-case password is accepted); login checks the
  password for presence only; terms required; `fieldErrorsFrom` maps issues to
  field names.
- **Password guidance:** length-based, never claims "strong"; counts Unicode
  code points (emoji counted as one); common-password detection.
- **Error mapping:** `invalid_credentials` never echoes the raw message;
  `user_already_exists` and `invalid_credentials` produce different context
  messages; 429 → rate-limited with retry-after; status 0 → network; unknown
  code → server error; 404 response → not-connected.

## 4. Smoke tests — `tests/smoke.test.mjs` (31 tests, all pass)

Added 11 auth checks on top of Prompt 1's 20:

- Each auth route returns 200, `noindex`, exactly one `<h1>`, a canonical, and
  no placeholder copy.
- `/signup?pack=creator` renders; an unknown `pack` is ignored (no
  "Continue to the dashboard" link).
- `/api/auth/*` returns non-200 (not connected) — never a success.
- `/auth/confirm` redirects to a recovery action, never claims success.
- The login page states the httpOnly-cookie behaviour and has no
  remember-me checkbox.

## 5. Browser QA

The browser window was fixed at desktop width (1280 px). Every route was
opened and its DOM inspected; interactions were exercised with real input. The
mobile layout is driven by `lg:` breakpoints (brand panel `hidden lg:block`,
compact header `lg:hidden`, form `order-1` first) and is covered by the
responsive class logic and the DOM structure rather than a resized viewport.

**`/login`**
- Structure: brand panel (aria-hidden) + card with h1, email, password
  (show/hide + guidance + status), forgot link, submit, sign-up link.
- Show/hide: clicking "Show password" flips the input and renames the button
  to "Hide password" with `aria-expanded`.
- Validation: submitting `not-an-email` + `x` shows "Please enter a valid email
  address." on the email field with `aria-invalid` and moves focus to it. The
  short password is accepted at sign-in (presence-only).
- Not-connected: a valid email + password shows "The sign in service is not
  connected on this deployment, so nothing was sent or saved." inline — no
  fake success.

**`/signup`**
- Structure: full name, email, password (guidance + status), confirm password,
  optional business name/type, terms checkbox with the AI-generated/fictional/
  synthetic notice and Terms/Privacy links, submit, sign-in link.
- Validation: empty submit shows inline errors on full name, email, password
  (15-character floor) and terms; focus moves to the full name field. Optional
  business fields show no errors.
- Password guidance: typing `short` updates to "10 more characters to reach the
  15-character minimum." and the status to "Password is 5 of 15 characters."

**`/verify-email`**
- "Check your inbox" with the privacy-preserving copy, an optional email
  field, and a resend button counting down ("Resend available in 58s",
  disabled) with "Back to login" / "Back to home".

**`/forgot-password`**
- Email + submit. Submitting shows the honest "not connected" error, not a
  fake success.

**`/reset-password`**
- Without a token: "No recovery session found" alert (`role="alert"`) plus the
  new-password form with show/hide and guidance.
- `?expired=1`: "This link is no longer valid" with "Request a new reset link"
  (→ `/forgot-password`) and "Back to sign in".

**`/auth/callback`**
- No `code`: "This link needs a browser" with "Go to sign in".
- With `?code=fakecode`: shows "Completing your sign-in…" then, after the
  hand-off cannot run, "Nothing was signed in — the authentication service is
  not connected". Never claims success.

**`/auth/confirm`**
- Redirects (303) to `/verify-email?link=unavailable`, which shows "This link
  couldn't be opened" with the resend recovery action.

## 6. Accessibility checks

- Real `<label>` on every input, referenced by `htmlFor`/`id`.
- Errors are real text in the DOM, linked by `aria-describedby`, with
  `aria-invalid`, inside `role="alert"` containers.
- Password reveal is a `<button type="button">` with a state-dependent
  accessible name ("Show password" / "Hide password"), `aria-expanded` and
  `aria-controls`.
- Strength indicator is `role="status"` with a text summary, announced on
  change.
- Enter submits; on a failed submit focus moves to the first field with an
  error.
- Correct `type`/`autocomplete`: `email`/`username`, `password`/
  `current-password` (login), `new-password` (sign-up/reset), `name`,
  `organization`; `enterKeyHint` on the last field.
- Toasts are defined but never the sole carrier of an error — every message is
  also inline.
- Typing is never blocked during a request; only the submit button shows the
  submitting state.

## 7. Defects found and fixed (this prompt)

1. **`order` used as a DOM prop** in `auth-shell.tsx` (Tailwind class, not an
   attribute) — moved to `order-1`/`order-2` classes.
2. **`Field` children typed as `ReactNode` but called as a function** — typed
   as a render prop `(a11y) => ReactNode`.
3. **`login-form` `email-not-confirmed` status missing `message`/`action`** —
   added to the union.
4. **`signup-form` initial `termsAccepted: false` not assignable to the
   `z.literal(true)` payload type** — introduced a mutable `FormValues` type
   and validated on submit.
5. **`fieldErrorsFrom` return type caused `Partial<Record<never, …>>`** —
   simplified to `Partial<Record<string, string>>`.
6. **`e.status` possibly undefined** in the error mapper — guarded with
   `!= null`.
7. **`networkError` action union too narrow** for "read the session" — widened
   to `string`.
8. **`LogoutResult` referenced but not declared** — added.
9. **`/auth/callback` missing canonical** — added `alternates.canonical`.
10. **`/auth/confirm` returned 500** — `NextResponse.redirect` needs an absolute
    URL; wrapped the relative target in `new URL(target, request.url)`.
11. **Login "continue to /dashboard" notice showed for the default** — the
    notice now only appears when a `next` param was explicitly supplied.
12. **Password status showed a static "Password guidance" label when empty** —
    now shows nothing until there is a state to announce.
13. **Cooldown re-arm used `setState` inside an effect** (lint) — re-arm now
    remounts the button via a `key`, which is the React-idiomatic reset.
14. **`<a href="/">` in the auth shell** — replaced with `next/link`.

## 8. What awaits Prompt 5

- Install `@supabase/supabase-js` and `@supabase/ssr`; set the env vars.
- `proxy.ts` + `lib/supabase/proxy.ts` `updateSession` (PKCE, no `code` in
  between, cache headers applied).
- The six `/api/auth/*` routes, the `/auth/callback` code exchange and the
  `/auth/confirm` `verifyOtp` body (replacing the honest redirect stub).
- Supabase email templates, URL allowlist, Resend SMTP configuration.
- Turnstile keys and the Supabase CAPTCHA switch.
- `/dashboard` (the customer app) — the redirect target only.
- Re-run the smoke tests against the live auth routes.

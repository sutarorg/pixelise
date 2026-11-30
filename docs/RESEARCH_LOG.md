# Research log

> Dated log of external research that shaped product copy, pricing or comparisons. Append new entries; never delete.
> Prices change often, so re-verify anything older than 30 days before reusing it in copy.

## 30 November 2026 — Prompt 1

### Framework
| Source | Finding | Used for |
|---|---|---|
| nextjs.org/blog + npm | Latest stable Next.js **16.4.6** (9 Nov 2026); 16.x is Active LTS; Node ≥ 20.9 | Pinned version |
| `node_modules/next/dist/docs` (bundled) | Turbopack default. `params`/`searchParams` are async. Global `PageProps`/`LayoutProps` helpers. With `cacheComponents`, `new Date()` needs `'use cache'` or `connection()`, `dynamicParams` is unsupported, and `generateStaticParams` must return ≥1 entry. `middleware` → `proxy` | Footer year cache, blog slug handling, future auth proxy |

### xAI (docs.x.ai/developers/model-capabilities/video/overview)
| Finding | Used for |
|---|---|
| `grok-imagine-video-1.5-lite` (released 6 Oct 2026): text-to-video and image-to-video with native audio, 1–15 s, 480p/720p (1080p upscale), 9:16 supported. **No reference images, no first/last-frame control** | Output spec (15 s / 720p / 9:16 / audio). A single starting frame per creator. Copy avoids identity and lip-sync guarantees |
| Price $0.02 / $0.03 / $0.14 per second (480p / 720p / 1080p), so 15 s at 720p ≈ **$0.45** | Margin check for packs (₹156–₹250 per video) |
| `grok-imagine-video-1.5`: $0.08/$0.14/$0.25 per s, up to 14 reference images | Possible future "consistency" tier; not offered |
| API: `POST /v1/videos/generations` → poll `GET /v1/videos/{request_id}` (status `done`/`failed`/`expired`); `video.url` is temporary | Async job → poll → copy to R2 design (Prompt 3) |
| `grok-4.7` text model available; `grok-imagine-image-2.0` $0.04/image | Script drafting (Prompt 3) |

### Dodo Payments
Merchant of record; calculates and collects GST; supports one-time payments; UPI is live for Indian merchants. Used
for: "GST shown at checkout" copy and the one-time-pack model (Prompt 4).

### Competitors (all fetched 30 Nov 2026; promos noted)
**MakeUGC — makeugc.ai/pricing** (Black Friday / Cyber Monday promo live)
- Starter $59/mo ($29.50 promo, yearly): 500 credits, 480p/720p, no API, 300+ actors
- Growth $79 ($39.50): 1,000 credits, HD/2K/4K, 1 custom avatar, 500+ actors
- Pro $149 ($74.50): 2,000 credits, unlimited parallel, API/MCP, 3 custom avatars, 1,000+ actors
- Enterprise custom; "$1 to start"; 50+ languages; AdFlow, Product in Hand, Motion Control, Batch Mode
- Models listed: Gemini Omni Flash, Grok Imagine 1.5, Seedance, Veo 3.1, Kling 4.0, MiniMax, WAN
- Third-party API pages showed conflicting plans; the live page was preferred.

**MorphAds — morphads.in**
- Beta, "200+ beta users"; ₹20/s (720p), ₹40/s (1080p), prepaid
- Packs: Single Shot ₹500 (2), Starter ₹1,500 (7), Growth ₹5,000 (25), Agency custom; USD $11.99 / $34.99 / $114.99
- 9 Indian languages; 9:16, 4:5, 16:9; 4K images ₹20 each; ASCI disclosure overlay; white-label and API on roadmap

**OpenArt — openart.ai/pricing** (Cyber Monday promo live)
- Monthly: Starter $14 (4,000 credits ≈ 50 videos), Plus $34 (12,000 ≈ 150, commercial use), Pro $56 (24,000 ≈ 300), Wonder $240 (106,000 ≈ 1,300)
- Annual regular $13/$27/$44/$175; promo $11/$24/$36/$144
- 100+ models; "Director" mode includes UGC ads
- Third-party (labelled as such in the article):
  - reloop.so/blog/article/openart-ai-review/ (24 Sep 2026): 40 trial credits for 7 days; Starter has no commercial use; auto-renew; no prorated refunds
  - sloptv.co/reviews/openart-ai-review (updated 7 Oct 2026): one-time 40 credits expiring after 7 days
  - theexpertranking.com/tools/openart/ (25 Sep 2026): no public API; Director launched 23 Jun 2026, chat-directed films up to 5 min

### Design reference
- getazuri.com: **HTTP 503** on 30 Nov 2026, and no screenshots were supplied. The design follows the owner's concept PNG
  (`docs/reference/pixelise-concept-reference.png`) plus the Azuri-style brief in the spec.

---

## 30 November 2026 — Prompt 2: authentication (frontend contract)

Researched on 30 Nov 2026. Findings below shaped `docs/AUTH_CONTRACT.md`, which is the document Prompt 5 must implement against.

### Next.js 16.4.6 (local docs in `node_modules/next/dist/docs/01-app/`)
- **`middleware.ts` is deprecated and renamed `proxy.ts`.** The root file exports `proxy(request)` (`03-api-reference/03-file-conventions/proxy.md`). It runs before routing, is deployed separately from render code, and must not rely on shared modules or globals.
- Next's own **"Authentication with Cache Components"** guide (`02-guides/authentication-with-cache-components.md`) confirms the session read happens at request time and cannot be prerendered into the static shell: authenticated UI streams behind a `<Suspense>` boundary, session-derived data is cached with `'use cache'` + `cacheTag`, and mutations go through the Data Access Layer.
- **`use(browser())`** (`react-dom`, React 19.3) suspends during prerendering so a Client Component's first browser render cannot match the server HTML. Wrapped in `<Suspense>`, the fallback becomes the initial HTML and the component renders client-side. This is the supported way to keep a component that touches browser-only APIs out of the server render, instead of relying on the old `useSearchParams` bailout.
- `useSearchParams` still needs a `<Suspense>` boundary; with `cacheComponents` the boundary renders on the server at request time when the route reads request data.
- `PageProps<'/x'>` is the typed props helper; `params`, `cookies()` and `headers()` are async.

### Supabase Auth (official guides)
- **SSR ⇒ PKCE.** Clients: `createBrowserClient` (singleton) and `createServerClient` with `cookies: { getAll, setAll(cookiesToSet, headers) }` in try/catch. `setAll` must receive the cache headers (`Cache-Control`, `Expires`, `Pragma`) and those must be applied to the response, otherwise the CDN can serve a cached session.
- **`getClaims()`, never `getSession()` on the server** — `getClaims()` verifies the JWT locally with asymmetric keys.
- Cookie name `sb-<ref>-auth-token`. Refreshing the token in two places can trigger reuse detection and revoke the session.
- Email confirmation template: `{{ .SiteURL }}/auth/confirm?token_hash={{ .TokenHash }}&type=email&next={{ .RedirectTo }}`; a server route calls `verifyOtp({ type, token_hash })` then redirects. **The upstream example does not validate `next` — Pixelise must.**
- Recovery template uses `type=recovery&next=/reset-path`, then `updateUser({ password })`.
- `signUp` takes `options.emailRedirectTo`, which must be in the Auth URL allowlist (wildcards allowed); otherwise the link falls back to the Site URL.
- `resetPasswordForEmail` never reveals whether the account exists. Hosted projects require email confirmation by default, so `signUp` returns a pending user rather than a session.
- Error codes: `invalid_credentials`, `email_not_confirmed`, `user_already_exists`/`email_exists`, `weak_password` (with reasons), `same_password`, `over_email_send_rate_limit`/`over_request_rate_limit` (429), `otp_expired`, `flow_state_expired`/`not_found`, `session_expired`/`not_found`, `refresh_token_not_found`, `signup_disabled`, `validation_failed`, `email_address_invalid`, `captcha_failed`, `user_banned`, `unexpected_failure`. Network failure arrives as `AuthRetryableFetchError` with status 0. **Branch on `error.code`, never `message`.**
- Rate limits: 60 s between sign-up/OTP/recovery requests per user; 30 requests per 5 min per IP for sign-up/sign-in and verification; custom SMTP starts at 30 emails/hour (raised under Auth → Rate Limits, `rate_limit_email_sent`); the built-in sender is 2 emails/hour for organisation members.
- Email links are unreliable: link scanners consume tokens, and the PKCE verifier only exists in the originating browser, so cross-device links fail. Prefer `token_hash` + a confirm route.

### Resend SMTP (Resend's own docs, resend.mintlify.dev)
- Host `smtp.resend.com`, port **465**, **username `resend`** (fixed), password = the API key (`re_…`).
- Free tier 3,000 emails/month, 100/day. Supabase Auth → SMTP Settings: enable custom SMTP, set sender email + name.
- SPF, DKIM and DMARC required on the sending domain.

### Cloudflare Turnstile (Supabase CAPTCHA)
- Supabase Attack Protection can require a CAPTCHA on sign-up, sign-in, password reset and resend; Turnstile is the supported provider and is free, so no new paid vendor.
- The frontend passes `captchaToken` in `options` to `signUp`, `signInWithPassword`, `signInWithOtp` and `resetPasswordForEmail`. Tokens are single-use — reset the widget and get a fresh token after a failed attempt.
- **Rollout order matters:** set the site key first, deploy, then enable CAPTCHA in Supabase. Enabling it first breaks every protected call.
- With no site key configured, nothing renders and no token is sent, so the UI can ship before the dashboard switch.

### Password and form UX (NIST SP 800-63B-4, July 2025; WCAG 2.2 AA)
- **15 characters minimum** when the password is the only sign-in factor; 8 only when a second factor is always required. Pixelise is password-only, so the floor is 15.
- **No composition rules** (no mandatory upper case/digits/symbols), **no periodic expiry**, no security questions, no hints.
- Accept at least 64 characters (Pixelise accepts 128), spaces, all printable ASCII and Unicode; **count Unicode code points**, never UTF-16 units; never trim or truncate.
- Screen against breached/common passwords and give the reason for rejection. Paste must be allowed; password managers and autofill must work.
- `autocomplete`: `username` on the account-identifying field even when it holds an email, `current-password` at sign-in, `new-password` at registration and reset, `name`, `organization`, and `one-time-code` for verification codes.
- Every form should post, so a form submitted before scripts run never puts a password in the URL.
- The strength indicator must never claim "strong" from length alone, and screen readers must hear its state change.

### Decisions taken
- PKCE via `@supabase/ssr` with cookie sessions only; **no localStorage**.
- Email links go to a server `/auth/confirm` route (`token_hash`); the PKCE code exchange goes to `/auth/callback`.
- `next` redirects validated by one shared implementation used by both client and server.
- Login treats unknown email and wrong password identically.
- Resend cooldown 60 s, matching the Supabase per-user window; 429s drive the countdown.
- **"Keep me signed in" omitted** — Supabase already persists the session in the httpOnly cookie; a checkbox that does nothing would be a dark pattern. The page states the behaviour in words instead.
- Turnstile recorded as the Prompt 5 bot-prevention option (Cloudflare is already in the stack).

---

## 30 November 2026 — Prompt 3: Pixelise Studio (customer app frontend)

Researched 30 Nov 2026. Findings below shaped `docs/STUDIO_API_CONTRACT.md`, the Studio shell and the create-ad wizard.

### xAI Grok Imagine Video 1.5 Lite (capabilities the UI must not over-promise)
- **Duration 1–15 s** (default 8 s on the API). Pixelise fixes 15 s.
- **Resolution:** the Lite tier renders **720p and upscales to 1080p**; the flagship 1.5 is the only native-1080p model. Reference-to-video caps at 720p. Pixelise specifies 720p, which is honest.
- **Native audio** generated in the same pass (ambience, effects, voices, lip-sync on 1.5). Audio on by default.
- **Aspect ratios:** 9:16 vertical supported among 7–9 ratios.
- **Start image:** Lite takes **one start image** (image-to-video) and **no reference images**. The flagship supports up to 7 reference images. **Multi-reference and voice-reference features are documented for the flagship, not confirmed for Lite.**
- **Implication for the UI:** do **not** promise a persistent identity/voice reference, multi-reference consistency, or a specific creator "voice". A single creator image drives one generation. Selection is per-generation, not a retained voice model. The UI shows the start frame (creator portrait) and labels the creator as AI-generated/fictional.

### Multi-step form / wizard UX (accessible dashboards)
- Group steps by meaning; **3–5 fields per step**; validate each step before advancing; never validate everything at the end.
- Use a **numbered stepper** for a fixed, small number of stages (exactly Pixelise's case): each step labelled, current position and total always visible, `aria-current="step"` on the active one.
- **Focus management:** on each step change, move focus to the new step's **heading** (`tabIndex={-1}`), not the first field, so the step title is announced. Announce transitions in an `aria-live` region ("Step X of N: <title>").
- **Progressive disclosure:** reveal dependent fields only when needed; never silently invalidate a later step when an earlier answer changes — warn that dependent choices reset.
- **Save-and-resume** for anything longer than three steps; end with a review before any irreversible submit. Back navigation must be lossless.
- Keyboard: stepper operable by arrow keys + Home/End; focus only on the active tab (`tabIndex` 0 active, -1 others).

### Long-running job status UI
- Drive status from the backend job's real stages: Queued, Preparing, Submitted, Generating, Retrieving, Saving, Completed, Failed, Needs review.
- **Do not invent a percentage** unless the provider reports a trustworthy one. Grok generation time varies; never promise exact seconds.
- **Realtime + polling fallback:** Supabase Realtime handles reconnection automatically with exponential backoff — do not hand-roll reconnection. Drive UI state from the subscribe status (SUBSCRIBED / TIMED_OUT / CHANNEL_ERROR / CLOSED) and **keep a polling fallback** (e.g. 60 s) while Realtime is unavailable or reconnecting. Re-fetch after a window-visibility change.
- The job continues when the browser closes (server-side job + job ID). **No double credit on retry/reload** — the frontend never creates a new job for an existing one; retry only when the backend says retry is safe.
- On an uncertain outcome, show an honest "we're checking your generation" state rather than a fake success or failure.

### Video player & media
- Use the **native HTML5 `<video controls>`** element: keyboard support, focus indicators and screen-reader semantics are free; custom players must earn that behaviour.
- **Muted by default**; autoplay only muted (unmuted autoplay is blocked by browsers). Provide a visible unmute control. `playsinline` for iOS. `preload="metadata"` or `none` for lazy loading.
- **Download via short-lived signed R2 URLs** — never a permanent public link.
- Validate actual duration/resolution/aspect from the asset metadata before displaying it; show a fallback "your browser can't play this" + download link.
- Lazy-load video/image content; never prefetch all 50 large images at once.

### Design / conversion (ethical)
- Clarity, cognitive ease, progressive disclosure, visible progress, error recovery, user control.
- Empty states explain the next action with a working button. Skeletons while loading, real error states otherwise. **No fake metrics, invented projects or demo videos.**
- Optimistic UI only for **reversible, non-financial** changes. **Never** optimistically mark payment, credit or video success.

### Next.js 16 / React specifics (from local docs)
- `cacheComponents` + `partialPrefetching` are on. Data-fetching pages that read request data render at request time; set `export const instant = false` where a route reads params/searchParams (as in Prompt 2).
- React Server Components by default; mark components that use browser hooks (`useState`, event handlers, `window`) with `"use client"`.
- `<Suspense>` boundaries stream authenticated UI; the session read happens at request time.

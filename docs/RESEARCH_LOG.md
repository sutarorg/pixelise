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

---

## 30 November 2026 — Prompt 4: Admin dashboard (frontend)

Researched 30 Nov 2026. Findings below shaped `docs/ADMIN_API_CONTRACT.md`, the
admin shell and every admin screen. Frontend-only: the backend (Prompt 5) is
not built, so every surface shows honest "no records yet" / connection-unavailable
states rather than fake metrics.

### Admin-dashboard UX & data-table usability
- **Design around tasks, not tables.** List what each role does daily, then
  shape screens around those tasks. An operations console is a *manage and
  control* surface (editable tables, actions, forms, permissions), distinct
  from a read-only *dashboard* (charts, KPIs).
- **Information hierarchy:** Level 1 = key metrics + critical alerts + primary
  actions on load; Level 2 = filters and detail tables one interaction away;
  Level 3 = audit logs, history, advanced config. Show only the 3–5 most
  critical metrics; single-column priority order on narrow screens.
- **Data tables are the heart of admin.** Provide server-side search, filters,
  sortable headers (clickable, clear ▲▼ indicator), pagination (preferred over
  infinite scroll for predictable bulk actions), sticky headers, column
  visibility, and inline row actions. De-bounce search ~300 ms; never reset
  filters/sort when paginating; always confirm destructive operations.
- **Empty / loading / error states matter** in operational dashboards. Empty
  states explain the next action. No fake metrics, no invented rows.
- **Audit trails:** a timestamped record of who changed what, when, on which
  resource, plus actor + action type + affected resource + timestamp + IP.
  Required for accountability, compliance and incident investigation.

### Secure multi-tenant SaaS & RBAC (Next.js App Router)
- **Three-layer authorization:** (1) edge middleware — fast coarse gate
  (is the user logged in / in the right route group); (2) server-component
  layouts — granular per-page role/permission check; (3) server action / API
  route helper — last-line defense that re-verifies on every mutation.
- **Middleware is a gate, not the source of truth.** It cannot reach the
  database; enforce the real decision in server components, route handlers and
  the database. A role can change mid-session; the server must re-check.
- **Client-side role checks are a UI concern, not a security control.** Never
  rely on hiding links; the API must verify the role server-side.
- **RBAC for coarse UI/route access; ABAC for resource-level rules** (ownership,
  tenant boundaries, plan limits). Centralize policies as reusable functions
  for server components + route handlers; let the DB enforce invariants with RLS.
- `middleware.ts` is **deprecated in Next 16** in this project — use server
  components + route handlers for authorization (matches the Prompt 2 decision
  to use `proxy.ts` for session refresh in Prompt 5).

### Supabase admin / security / RLS practices
- **Enable RLS on every table in an exposed schema** and **force** it on
  tenant/user tables. Write one policy per operation (select/insert/update/
  delete); test both allow and deny cases for anon + authenticated roles.
- **Use `(select auth.uid())`, not bare `auth.uid()`,** inside policy
  expressions — the subquery lets Postgres cache the value per statement.
- **service_role key bypasses RLS** — it belongs only in server-side
  environments / secret managers, never in the browser bundle or client code.
- Use **`SECURITY DEFINER`** functions with `search_path = ''` and
  schema-qualified names for admin/system tasks that must bypass RLS; avoid
  recursive policies. Prefer a **secret key** over the legacy service_role
  JWT. `security_invoker = true` on Postgres 15+ views so they obey base-table
  RLS.
- **Storage and Realtime each need their own policies** — a correct table
  policy does nothing for a public bucket or public Realtime channel. Keep
  buckets/channels private by default. Storage paths must embed a user/tenant
  id to prevent cross-tenant reads; cap signed-URL TTL.

### AI-job monitoring & error triage
- **Classify failures before retrying.** Transient (429, 5xx, timeout,
  capacity/overload) → retry with capped exponential backoff + jitter.
  Non-transient (bad input, 401/403, policy rejection, insufficient balance) →
  fail immediately, no retry. **A timeout after request bytes were sent is an
  *unknown* outcome, not a failure** — reconcile by the provider idempotency
  key / external task id before resubmitting; never blindly resubmit an
  uncertain request (duplicate output + duplicate billing).
- **Write the job/state row before calling the provider**, give every job one
  stable idempotency key for its whole life, and make every state transition
  idempotent (monotonic compare-and-set). Hold credits, settle on verified
  delivery, release on terminal failure.
- **Never let a webhook be the only completion signal** — run a sweeper that
  polls stuck jobs. Verify output (size, container parses, duration) before
  marking delivered. Distinguish "queued / rendering / delivered / failed /
  dead"; a job that "never came back" needs a checking/reconciliation state,
  not a silent timeout.

### Dodo Payments operational APIs (webhooks, refunds, disputes)
- Dodo is a **Merchant of Record**: it calculates/remits tax (incl. GST),
  generates invoices, absorbs chargebacks. The app records normalized
  payment/subscription state and **never stores tax lines or card data**.
- **Webhook events** (HMAC-signed; `webhook-id` is the idempotency key):
  `payment.succeeded` / `payment.failed` / `payment.cancelled` /
  `payment.processing`; `refund.succeeded` / `refund.failed`;
  `dispute.opened` / `dispute.won` / `dispute.lost`. Verify the signature and
  treat the payload `status` as current state, not the last event.
- **Refunds are async** — the authoritative state is `refund.succeeded`.
  A lost dispute (chargeback) is a definitive funds reversal. Record refund
  and chargeback state so a customer is not left entitled after a reversal.
- **No subscriptions** in Pixelise — Dodo subscription events are out of
  scope. Pixelise uses one-time checkouts only.

### Accessible charts & responsive admin interfaces
- **SVG over Canvas** for accessibility: real text labels (`<text>`), `role="img"`
  + `aria-labelledby` (pointing at `<title>`/`<desc>`), and a companion data
  table. Canvas exposes nothing it draws — always provide a text fallback.
- **Never rely on color alone** — pair color with labels, patterns, shapes.
- **Truthful "no data yet" states** for charts; clear date ranges and
  accessible labels. Keyboard-navigable controls, focus rings, `aria-live`
  for updates.
- **Responsive admin:** decide what survives at each width. Desktop-first for
  high-density management; on narrow screens simplify charts, prioritize
  table columns, enlarge controls, replace hover with tap-accessible detail.

### Decisions taken
- Admin is a **separate, restrained operations console** (deep plum/charcoal
  sidebar, white/pale canvas, magenta accent only for selected actions/status
  highlights) — visually related to Pixelise but not the bright marketing
  collage. Desktop-first, fully mobile/tablet responsive.
- **No fake stats/users/payments/jobs/charts.** All metrics come from the
  backend; until Prompt 5 they render loading/empty/error states. Charts
  show "no data yet" rather than invented series.
- **Server-side authorization is Prompt 5's job.** The frontend builds the
  shell + pages and renders a proper 403/redirect state; it does **not** rely
  on hiding links, and never exposes data without the backend.
- Creator catalog integrity (50 expected) is **computed from the database**,
  not hardcoded — the admin shows actual vs expected counts and per-category
  counts from the API.
- Credit adjustments require **reason + confirmation + audit log**; balance
  fields are never directly editable. Package edits warn and rely on server
  validation (frontend price never overrides server truth).
- Testimonials default to `pending_verification`/`unpublished`; verified only
  with an evidence/consent record in the audit trail. Brand strip distinguishes
  text references from actual customers/partners — no unproven customer labels.

## Prompt 5: Complete backend, APIs, integration, testing (30 Nov 2026)

Re-checked all provider APIs against current official docs before implementation.

### xAI (verified 30 Nov 2026)
- **Video**: `POST https://api.x.ai/v1/videos/generations` with `Authorization: Bearer $XAI_API_KEY`.
  - Model `grok-imagine-video-1.5-lite`. One model ID for text-to-video and image-to-video; the image count picks the mode (0 = text-to-video, 1 = image-to-video first frame). **Reference images NOT supported on Lite.**
  - Request fields: `model`, `prompt` (required, ≤2000 cl100k tokens / 60000 UTF-8 bytes), `duration` (1–15 s), `aspect_ratio` (auto/1:1/16:9/9:16/3:2/2:3/3:4/4:3), `resolution` (480p/720p/1080p), `image_url` (one JPEG/PNG/WebP for first frame). Native audio supported.
  - Returns `request_id`. Poll `GET https://api.x.ai/v1/videos/{request_id}` → `status` ∈ done/processing/failed/expired; result at `video.url`.
  - **Critical**: timeout-after-submit = uncertain outcome → never auto-resubmit; reconcile by request lookup or mark `submission_unknown`.
- **Text**: model `grok-4.7`. Responses API + Chat Completions (OpenAI-compatible). Base `https://api.x.ai/v1`.
  - **Structured Outputs** via `response_format.type: "json_schema"` with `json_schema.{name, strict, schema}` (Chat) or `text.format` (Responses). Reasoning effort low/medium/high/xhigh.
  - Always validate output with Zod even when Structured Outputs is used.

### Dodo Payments (verified 30 Nov 2026)
- **Checkout Sessions API**: `POST /checkouts` (`client.checkoutSessions.create`). Body: `product_cart: [{product_id, quantity}]`, `billing_currency: "INR"`, `customer: {email, name, phone_number}`, `billing_address: {country: "IN", zipcode}`, `allowed_payment_method_types: ["upi_intent","credit","debit","apple_pay"]`. Returns `{checkout_url}`.
- **UPI** requires: billing country IN, currency INR, `upi_intent` in allowed methods, and (for non-India merchants) Adaptive Currency for subscriptions — one-time INR products don't need it. **Confirm UPI appears in the live merchant's approved checkout before calling it supported.**
- **Webhooks**: Standard Webhooks — headers `webhook-id`, `webhook-signature`, `webhook-timestamp`; HMAC-SHA256; ~5-min timestamp window. **Verify against the RAW request body** (sanitising first breaks signatures). Reject invalid signature (401).
- **Events**: `payment.succeeded/failed/processing/cancelled`, `refund.succeeded/failed`, `dispute.opened/.../lost/won`, etc. `payment.succeeded` is the authoritative paid state.
- API key prefix `test_` (test mode) / `live_` (production). Webhook secret never in browser.
- **No subscriptions** — one-time credit packs only.

### Supabase (verified 30 Nov 2026)
- `@supabase/ssr` is mandatory for App Router: `createBrowserClient`, `createServerClient`. Server client uses `cookies()` from `next/headers`.
- **Next 16 proxy.ts** replaces `middleware.ts` for session refresh (refresh access token on every request; redirect unauthenticated on protected routes). The exported function is `proxy`.
- Service role key server-only; publishable/anon key for browser. **RLS on every table** — no exceptions.
- Queues via **pgmq**; Cron via Supabase Cron; Edge Functions for provider calls. Keep pgmq schema/functions inaccessible to browsers; queue access server-only. Cron calls functions with a secret from Supabase Vault.
- SECURITY DEFINER RPC functions for credit lifecycle with `search_path=''`; revoke direct client INSERT/UPDATE/DELETE on wallets/ledger/holds.

### Cloudflare R2 (from Prompt 4 research, confirmed)
- S3-compatible API. Presigned PUT/GET URLs for private buckets; narrow CORS; stream large objects; lifecycle policies. Server-side SDK only — never expose R2 secret keys in browser.

### Resend (from Prompt 4 research, confirmed)
- API for transactional emails; custom SMTP for Supabase Auth after domain verification (SPF/DKIM/DMARC). Outbox pattern decouples email failure from transactions; idempotency keys for transactional emails.

### Next.js App Router (16.4.6)
- Route handlers (`route.ts`), Server Actions (`"use server"`), server-only modules. `cacheComponents` + partial prefetching. proxy.ts for session refresh. No `dynamic = "force-dynamic"` (rejected by cacheComponents).

### Google Drive (connected)
- 6 supplied showcase videos present: `vYFMSs2Skrg.mp4`, `energy-drink.mp4`, `everyday-sneakers.mp4`, `hair-serum.mp4`, `everyday-tote.mp4`, `hair-care-ad.mp4`. Plus product images and logo files. These are the user-supplied showcase assets; import requires rights/permission approval (never auto-publish, never replace with fakes).

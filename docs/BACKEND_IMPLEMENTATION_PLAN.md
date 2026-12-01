# Pixelise — Backend Implementation Plan (Prompt 5)

> 30 November 2026. This is the integration and production-hardening plan for the
> complete real backend. It consolidates the plan, threat model, schema diagram,
> API list, provider setup, data-flow and test plan. Implementation follows this
> document; the frozen frontend contracts (`STUDIO_API_CONTRACT.md`,
> `ADMIN_API_CONTRACT.md`, `AUTH_CONTRACT.md`) are the source of truth for the
> wire shapes the backend must satisfy.

## 1. Architecture

```
Browser (marketing / auth / studio / admin)
        │  fetch /api/*  (cookies: Supabase session)
        ▼
Next.js App Router route handlers (Vercel, Node runtime)
   ├── /api/auth/*        → Supabase Auth (GoTrue) via @supabase/ssr
   ├── /api/studio/*      → customer app APIs (ownership-checked)
   ├── /api/admin/*       → admin APIs (RBAC-checked)
   ├── /api/billing/*     → authoritative pricing + Dodo checkout
   ├── /api/generations   → create job + reserve credit + enqueue
   ├── /api/webhooks/dodo → verified, idempotent payment fulfilment
   ├── /api/contact       → persist + Resend notify
   └── /api/health        → liveness (no secrets)
        │
        ▼  (server-only, service role)
Supabase Postgres (RLS + SECURITY DEFINER RPC credit functions)
   ├── auth.users (GoTrue)  + profiles / user_roles / user_settings
   ├── credit_wallets + credit_transactions (append-only) + credit_holds
   ├── creator_avatars (50 protected) + avatar_categories (10)
   ├── products / product_assets / ad_projects / ad_scripts
   ├── generation_jobs (canonical state) + assets
   ├── credit_packs / purchases / webhook_events
   ├── email_outbox / contact_requests / testimonials / brand_references
   ├── audit_logs / system_settings
   └── pgmq queues (video_submit, video_poll, email, reconcile)
        │
        ▼  (Edge Functions / Cron, Vault secret)
   xAI (grok-4.7 text, grok-imagine-video-1.5-lite video)
   Dodo Payments (one-time INR + UPI)
   Cloudflare R2 (private buckets + presigned URLs)
   Resend (SMTP for Auth, transactional API)
```

- **Source of truth**: Postgres job/wallet/ledger rows. Queue messages trigger
  work; job records govern state. No CPU-heavy rendering in Edge Functions.
- **Secrets**: Vercel env + Supabase Vault only. Never in GitHub, never in
  client bundles. Service role key server-only.
- **No new vendors** without owner approval. FFmpeg transcoding out of scope.

## 2. Threat model

| Threat | Control |
|---|---|
| IDOR (user reads another's product/project/job/asset) | RLS per-user ownership on every user-owned table + ownership check in every API |
| Admin escalation / client-side role trust | `user_roles` table is server-controlled; API checks role server-side; client can never set role |
| Admin data exposure to customers | `/api/admin/*` requires admin/super_admin role; RLS denies customers; `AdminGuard` 403 |
| Credit double-spend / race | `reserve_generation_credit` uses `SELECT ... FOR UPDATE` on wallet + unique hold idempotency key; capture/release exactly-once via state machine |
| Dodo webhook forgery | HMAC-SHA256 over raw body + timestamp window; reject invalid signature (401); dedupe event ID via unique constraint |
| Webhook replay | unique `event_id` constraint + idempotent transaction |
| Payment underpayment / wrong package | server loads pack price/credits/Dodo mapping from DB; client sends only pack ID; verify amount/currency/product in fulfilment |
| SSRF (product URL import) | http/https only; deny loopback/private/reserved/link-local/metadata IPs; re-resolve + re-check IP on every redirect; timeout, size cap, content-type allowlist, redirect limit; no script execution |
| Path traversal / object-key injection | R2 keys are constructed server-side from validated UUIDs; never accept client keys |
| Content-type spoofing / oversized upload | MIME sniff + size cap + dimension check server-side; never trust browser Content-Type |
| Prompt injection (user product text overriding system) | user text is delimited as untrusted data; system prompt is fixed; output validated with Zod; no invented claims |
| Secrets in logs/jobs | redact API keys, tokens, signed URLs, full PII from logs and job rows |
| Token leakage to client | service role never in client; admin tables never expose tokens/private media URLs |
| Account enumeration | signup/login/reset return safe generic messages; no "email exists" disclosure |
| Abuse / rate limiting | rate limits on auth, generation, upload, import, contact |
| Email secret exposure | email outbox stores safe payload only; never message bodies/secrets |

## 3. Schema diagram (tables → relationships)

```
auth.users ─1─1─ profiles ─1─1─ credit_wallets
   │                    │                      │
   │                    └─1─N─ user_settings   └─1─N─ credit_transactions (append-only)
   │                                             └─1─N─ credit_holds ─N─1─ generation_jobs
   └─1─N─ user_roles (customer/admin/super_admin)

avatar_categories (10) ─1─N─ creator_avatars (50 protected, unique code)

profiles ─1─N─ products ─1─N─ product_assets
products ─1─N─ ad_projects ─1─N─ ad_scripts (versioned)
ad_projects ─1─1─ creator_avatars

profiles ─1─N─ generation_jobs ─1─N─ assets
generation_jobs ─1─1─ credit_holds
ad_projects ─1─N─ generation_jobs

credit_packs (4 fixed) ─1─N─ purchases ─1─N─ webhook_events
purchases ─1─1─ profiles

email_outbox, contact_requests, testimonials, brand_references,
audit_logs, system_settings (non-secret only)
```

## 4. Database migrations (ordered, idempotent)

`supabase/migrations/`:
1. `001_extensions.sql` — pgcrypto, pg_trgm; pgmq extension for queues.
2. `002_profiles_auth.sql` — profiles, user_settings, roles/user_roles.
3. `003_creators.sql` — avatar_categories (10), creator_avatars (50, unique codes).
4. `004_products.sql` — products, product_assets.
5. `005_projects.sql` — ad_projects, ad_scripts.
6. `006_generations.sql` — generation_jobs, assets.
7. `007_credits.sql` — credit_wallets, credit_transactions, credit_holds + RPC functions.
8. `008_billing.sql` — credit_packs, purchases, webhook_events.
9. `009_content.sql` — email_outbox, contact_requests, testimonials, brand_references.
10. `010_audit_settings.sql` — audit_logs, system_settings.
11. `011_rls.sql` — Row Level Security on every table; grants; revoke direct writes on wallet/ledger/holds.
12. `012_triggers.sql` — auth.users trigger → create profile + wallet (once, recoverable).
13. `013_seed.sql` — seed 10 categories + 50 creators + 4 packs + 5 testimonials (idempotent).
14. `014_queues.sql` — pgmq queues (video_submit, video_poll, email, reconcile).

## 5. API list

### Auth (Prompt 2 frontend)
- `POST /api/auth/signup`, `/login`, `/resend-verification`, `/forgot-password`, `/reset-password`, `/logout`
- `GET /api/auth/session`

### Customer / studio (Prompt 3 frontend)
- `GET/POST /api/studio/products`, `GET/PATCH /api/studio/products/[id]`
- `POST /api/studio/products/[id]/analyze` (xAI text, zero credits)
- `POST /api/studio/products/[id]/import-url` (SSRF-safe fetch)
- `GET/POST /api/studio/projects`, `GET/PATCH /api/studio/projects/[id]`
- `GET/POST /api/studio/projects/[id]/scripts`, `POST /api/studio/scripts/[id]/approve`
- `GET /api/studio/creators`
- `POST /api/generations` (create job + reserve credit + enqueue)
- `GET /api/generations/[id]` (status + presigned download)
- `GET /api/studio/credits`, `GET /api/studio/purchases`, `GET/PATCH /api/studio/profile`, `GET/PATCH /api/studio/settings`

### Billing
- `GET /api/billing/packs` (authoritative pricing)
- `POST /api/billing/checkout` (create pending purchase + Dodo session; returns checkout_url only)
- `POST /api/webhooks/dodo` (verified, idempotent fulfilment)

### Admin (Prompt 4 frontend — see `ADMIN_API_CONTRACT.md`)
- `GET /api/admin/session`
- `GET /api/admin/overview`, `GET /api/admin/overview/generations-trend`
- `GET /api/admin/users`, `GET /api/admin/users/[id]`, `POST /api/admin/users/[id]/suspend|unsuspend`
- `GET /api/admin/creators`, `GET /api/admin/creators/catalog-integrity`, `GET/PATCH /api/admin/creators/[id]`, `POST /api/admin/creators/[id]/activate|deactivate|portrait`, `GET /api/admin/categories`
- `GET /api/admin/products`, `GET /api/admin/products/[id]`, `POST /api/admin/products/[id]/approve|reject`, `DELETE /api/admin/products/[id]`
- `GET /api/admin/examples`, `PATCH /api/admin/examples/[id]`
- `GET /api/admin/generations`, `GET /api/admin/generations/[id]`, `POST /api/admin/generations/[id]/retry`, `POST /api/admin/generations/[id]/credits/adjust`
- `GET /api/admin/payments`, `GET /api/admin/payments/[id]`, `POST /api/admin/payments/[id]/refund`
- `GET /api/admin/credits`, `GET /api/admin/credits/[userId]`, `POST /api/admin/credits/[userId]/adjust`, `POST /api/admin/credits/reconcile`
- `GET /api/admin/packages`, `PATCH /api/admin/packages/[id]`
- `GET /api/admin/testimonials`, `POST /api/admin/testimonials/[id]/verify|reject`, `GET /api/admin/brand-strip`, `POST /api/admin/brand-strip/authorize`
- `GET /api/admin/emails`, `POST /api/admin/emails/[id]/retry`
- `GET/PATCH /api/admin/settings`
- `GET /api/admin/audit`

### Contact / misc
- `POST /api/contact`
- `GET /api/health`

## 6. Provider setup list

| Provider | What | Env var(s) |
|---|---|---|
| Supabase | project URL, publishable key, service role key | `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`, `SUPABASE_SERVICE_ROLE_KEY` |
| xAI | API key, text + video model | `XAI_API_KEY`, `XAI_TEXT_MODEL`, `XAI_VIDEO_MODEL` |
| Dodo | API key, webhook secret, environment, product IDs | `DODO_API_KEY`, `DODO_WEBHOOK_SECRET`, `DODO_ENVIRONMENT`, `DODO_PRODUCT_ID_MINI/CREATOR/GROWTH/AGENCY` |
| R2 | account ID, access key, secret, buckets, endpoint | `R2_ACCOUNT_ID`, `R2_ACCESS_KEY_ID`, `R2_SECRET_ACCESS_KEY`, `R2_BUCKET_PRIVATE`, `R2_BUCKET_PUBLIC`, `R2_S3_ENDPOINT`, `R2_PUBLIC_BASE_URL` |
| Resend | API key, from email | `RESEND_API_KEY`, `RESEND_FROM_EMAIL` |
| Contact | inbox | `CONTACT_INBOX_EMAIL` |
| Cron | secret | `INTERNAL_CRON_SECRET` |
| Admin bootstrap | first admin email | `ADMIN_BOOTSTRAP_EMAIL` |
| App | base URL | `NEXT_PUBLIC_APP_URL` |

## 7. Data-flow diagrams

**Credit reserve → capture → release:**
```
POST /api/generations (idempotency key)
  → validate ownership + approved script + 1 available credit
  → RPC reserve_generation_credit(job_id, idempotency_key)
        transaction: FOR UPDATE wallet → check available → insert hold + ledger → link job
  → insert generation_job (queued) + enqueue pgmq video_submit
  → return { id, status: queued }   (do NOT wait for MP4)
```
```
Edge submit-video-job:
  POST xAI /v1/videos/generations → store request_id (status: submitted)
  timeout-before-id → status: submission_unknown (hold kept, no resubmit)
```
```
Cron poll-video-jobs:
  GET /v1/videos/{id} → done → stream to R2 → validate → capture_generation_credit
        transaction: mark hold captured + ledger consume + asset row + status completed
  failed → release_generation_credit (reason) + status failed
```

**Dodo payment fulfilment:**
```
POST /api/webhooks/dodo (raw body)
  → verify HMAC-SHA256 (webhook-id/timestamp/signature) over raw body
  → insert webhook_events (unique event_id) — replay returns 200 no-op
  → if payment.succeeded:
       transaction: verify amount/currency/product/purchase → mark paid
       → add_purchase_credits(purchase_id) (ledger + wallet) → mark fulfilled
       → enqueue receipt email
  → refund.succeeded → compensating ledger entry (refund)
```

## 8. Test plan

**Unit (pure, no DB/credentials)** — run in `node --test`:
- Pricing/credit pack calculation (₹499→2, ₹999→5, ₹1999→12, ₹4999→32).
- Zod schemas (script output, product analysis, webhook payload).
- Prompt construction + sanitisation (user text delimited as data; no claim invention).
- Credit state transition validation (reserve/capture/release exactly-once rules).
- Dodo event normalisation (succeeded→captured, refund→compensating).
- R2 object-key generation + validation (namespace, no traversal).

**Database/integration (require Supabase test project)** — SQL tests under `supabase/tests/`:
- Profile/wallet created once per user.
- RLS: user A cannot read user B's rows.
- Exactly 50 creators, 5 per category; unique codes.
- Wallet cannot go negative.
- Concurrent reserve: only available balance reserved.
- Capture/release idempotency (second call is no-op).
- Purchase fulfilled once.
- Duplicate Dodo webhook adds credits once.
- Invalid webhook signature rejected.
- Refund ledger correction (append-only, never delete).
- User cannot alter package amount/credits.

**xAI integration (require XAI_API_KEY)** — marked not-verified without key:
- Text JSON schema response valid; no invented claims; correct model ID.
- Video request sets 15s/720p/9:16/audio; request ID stored.
- Poll pending/done/failed; timeout → uncertain, no double-submit; rate-limit backoff.

**E2E (require all credentials)** — sandbox only, no production data:
- Landing, auth lifecycle, product create/analyse/script/generate/download.
- Buy each pack → exact credit count.
- Contact → Resend inbox (test config).
- Admin inspection; customer cannot reach admin.

Provider tests that cannot run without credentials are marked **not verified** — never fabricated as passing.


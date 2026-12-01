# Pixelise — Deployment Guide (Prompt 5)

> 30 November 2026. This guide covers deploying the complete real backend:
> Supabase (Postgres + Auth + Edge Functions + Cron), the Next.js app on
> Vercel, and all provider configuration (xAI, Dodo, R2, Resend).

## 1. Prerequisites

| Provider | What you need |
|---|---|
| Supabase | A project with Postgres, Auth, Edge Functions, and Cron enabled |
| Vercel | A Next.js deployment (Node runtime) |
| xAI | An API key with access to `grok-4.7` and `grok-imagine-video-1.5-lite` |
| Dodo Payments | A merchant account with UPI enabled (India, INR) + 4 product IDs |
| Cloudflare R2 | Two buckets (private + public) + API token with S3 access |
| Resend | An API key + a verified sending domain (SPF/DKIM/DMARC) |

## 2. Database migration

Run the migrations in order against the Supabase Postgres database:

```bash
npx supabase db push --database-url "postgres://..."
```

Or apply them manually in order:

```
supabase/migrations/001_extensions.sql
supabase/migrations/002_profiles_auth.sql
supabase/migrations/003_creators.sql
supabase/migrations/004_products.sql
supabase/migrations/005_projects.sql
supabase/migrations/006_generations.sql
supabase/migrations/007_credits.sql
supabase/migrations/008_billing.sql
supabase/migrations/009_content.sql
supabase/migrations/010_audit_settings.sql
supabase/migrations/011_rls.sql
supabase/migrations/012_triggers.sql
supabase/migrations/013_seed.sql
supabase/migrations/014_queues.sql
```

All migrations are idempotent — re-running is safe.

## 3. Provider setup

### 3.1 Supabase

1. **Auth → SMTP Settings**: Configure Resend SMTP:
   - Host: `smtp.resend.com`
   - Port: `465` (SSL)
   - Username: `resend`
   - Password: `RESEND_API_KEY`
   - Sender email: a verified address on your domain (e.g. `auth@mail.pixelise.example`)
   - Sender name: `Pixelise`

2. **Auth → Email Templates**: Set the confirmation and recovery URLs:
   ```
   {{ .SiteURL }}/auth/confirm?token_hash={{ .TokenHash }}&type=email&next={{ .RedirectTo }}
   {{ .SiteURL }}/auth/confirm?token_hash={{ .TokenHash }}&type=recovery&next=/reset-password
   ```

3. **Auth → URL Configuration**: Set `Site URL` to `NEXT_PUBLIC_APP_URL` and add it to the redirect allowlist.

4. **Auth → Rate Limits**: Confirm the project's actual limits match the UI's assumed cooldowns (60s between sign-up/verification requests per user).

5. **Edge Functions**: Deploy the three functions:
   - `supabase/functions/submit-video-job.ts`
   - `supabase/functions/poll-video-jobs.ts`
   - `supabase/functions/process-email-queue.ts`

   Add secrets in the Supabase dashboard → Edge Functions → Secrets:
   - `XAI_API_KEY`, `SUPABASE_SERVICE_ROLE_KEY`, `R2_S3_ENDPOINT`, `R2_ACCESS_KEY_ID`, `R2_SECRET_ACCESS_KEY`, `R2_BUCKET_PRIVATE`, `RESEND_API_KEY`, `RESEND_FROM_EMAIL`

6. **Cron**: Set up a Supabase Cron job to poll the queues every 5 minutes:
   ```sql
   select cron.schedule('5-minutes', $$
     select pg_catalog.pg_notify('pixelise_cron', 'tick');
   $$);
   ```
   A cron worker (Edge Function or scheduled task) calls the three queue-processing functions.

### 3.2 xAI

- Create an API key at `console.x.ai`.
- Confirm the model IDs: `grok-4.7` (text) and `grok-imagine-video-1.5-lite` (video).
- Set `XAI_API_KEY`, `XAI_TEXT_MODEL`, `XAI_VIDEO_MODEL` in Vercel + Supabase Vault.

### 3.3 Dodo Payments

1. Create four one-time products (no subscriptions):
   - Mini: ₹499 / 2 credits
   - Creator: ₹999 / 5 credits
   - Growth: ₹1,999 / 12 credits
   - Agency: ₹4,999 / 32 credits

2. **UPI configuration** (India):
   - Merchant country: `IN`
   - Currency: `INR`
   - Add `upi_intent` to allowed payment method types
   - Confirm live merchant checkout supports UPI before calling it supported

3. Set up a webhook endpoint pointing to `POST /api/webhooks/dodo` on the deployed site. Copy the webhook secret to `DODO_WEBHOOK_SECRET`.

4. Set `DODO_API_KEY`, `DODO_ENVIRONMENT` (`test` or `live`), and the four `DODO_PRODUCT_ID_*` values.

### 3.4 Cloudflare R2

1. Create two buckets: `pixelise-private` and `pixelise-public`.
2. Create an API token with `R2.ReadWrite` scope.
3. Set the S3 endpoint (`https://<account-id>.r2.cloudflarestorage.com`) and credentials.
4. Configure CORS on the private bucket: allow `GET`/`PUT` from your app origin only.
5. Set `R2_ACCOUNT_ID`, `R2_ACCESS_KEY_ID`, `R2_SECRET_ACCESS_KEY`, `R2_BUCKET_PRIVATE`, `R2_BUCKET_PUBLIC`, `R2_S3_ENDPOINT`, `R2_PUBLIC_BASE_URL`.

### 3.5 Resend

1. Create an API key (`re_…`).
2. Verify a sending domain and set up SPF, DKIM, and DMARC.
3. Set `RESEND_API_KEY` and `RESEND_FROM_EMAIL`.

## 4. Vercel environment variables

Set all `NEXT_PUBLIC_*` and server-side vars in Vercel → Project → Settings → Environment Variables. **Never commit secrets.** The full list is in `.env.example`.

Key vars:
- `NEXT_PUBLIC_APP_URL` — the production URL
- `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` — browser-visible
- `SUPABASE_SERVICE_ROLE_KEY` — server-only
- `XAI_API_KEY`, `DODO_API_KEY`, `DODO_WEBHOOK_SECRET`, `R2_*`, `RESEND_API_KEY`, `INTERNAL_CRON_SECRET` — server-only

## 5. Admin bootstrap

The first admin is created by setting `ADMIN_BOOTSTRAP_EMAIL`. After deployment:

1. Sign up the bootstrap email as a normal user.
2. Grant the admin role directly in the Supabase SQL editor:
   ```sql
   insert into public.user_roles (user_id, role_id, granted_by)
   select id, 'admin', 'system'
   from auth.users
   where email = 'ADMIN_BOOTSTRAP_EMAIL';
   ```

## 6. Verification checklist

Before launch, verify each of these (provider tests that cannot run without credentials are marked **not verified**):

- [ ] Database migrations applied without errors
- [ ] 50 creators seeded (10 categories × 5), codes `IND_CREATOR_001`–`050`
- [ ] 4 credit packs seeded with exact pricing
- [ ] `GET /api/health` reports all providers configured
- [ ] Sign-up → email verification → sign-in flow works
- [ ] Product create → analyse → script generate → job create works
- [ ] Buy each pack → exact credit count (2/5/12/32)
- [ ] Dodo webhook `payment.succeeded` fulfils a purchase
- [ ] xAI video job: submit → poll → download → store → capture credit
- [ ] Contact form → Resend inbox
- [ ] Admin console: all 17 routes render real data
- [ ] Customer cannot reach `/api/admin/*` (403)
- [ ] RLS: user A cannot read user B's rows
- [ ] Wallet never goes negative under concurrent reserve
- [ ] Refund webhook appends a compensating ledger entry

## 7. Security notes

- **Service role key** is server-only. Never in the client bundle.
- **Webhook secret** is server-only. The webhook verifies HMAC-SHA256 against the raw body.
- **R2 keys** are constructed server-side from UUIDs. Never accept client-supplied keys.
- **SSRF**: the product URL import validates http/https, blocks private/reserved IPs, re-checks on redirect.
- **Credit mutations** go only through SECURITY DEFINER RPC functions. Direct client INSERT/UPDATE/DELETE on wallets/ledger/holds is revoked by RLS.
- **No subscriptions** — the four packages are one-time only.

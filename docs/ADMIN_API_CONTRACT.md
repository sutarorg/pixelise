# Pixelise Admin — frontend ↔ API contract

Status: **frontend contract frozen for Prompt 5 to implement.** Every client call
in this document points at a real route that Prompt 5 must create. Until then
those routes return 404, and the admin shows a truthful "not connected" /
"no records yet" state instead of fake data or a mock success.

Scope: the authenticated **admin operations console**. The customer-facing
Pixelise Studio and the production backend are covered by their own contracts
(`docs/STUDIO_API_CONTRACT.md`, `docs/AUTH_CONTRACT.md`).

---

## 1. Transport and conventions

- All requests are JSON: `Content-Type: application/json`, `Accept:
  application/json`. Responses share one envelope:
  `{ ok: true, … } | { ok: false, error, message?, fieldErrors?, … }`.
- **The frontend never shows success unless `res.ok && body.ok === true`.**
- **No fake/demo records, no mock adapters, no sample metrics.** Genuine
  empty, loading and error states. Where the backend has no data, the response
  is a real empty list — not a fabricated one.
- Admin auth is the Prompt 2/5 cookie session (httpOnly, `@supabase/ssr`). The
  admin shell calls `GET /api/admin/session` to decide whether to render the
  console, a sign-in redirect, or a **403 forbidden state**. Authorization is
  enforced **server-side in Prompt 5** — the frontend never relies on hiding
  links.
- **403 = not permitted**, **404 = not found**. Both render a permission /
  not-found state, never a fabricated record. The frontend never exposes data
  the backend did not authorize.
- **Optimistic UI is never used for financial or state-changing admin
  actions.** Credits, payments, suspends, moderation and testimonial
  approvals all wait for the server's truth. Adjustments require reason +
  confirmation + an audit record.

### Error envelope

| `error` | HTTP | Meaning |
| --- | --- | --- |
| `validation` | 400 | `fieldErrors` map, keyed by field |
| `not_found` | 404 | The record does not exist |
| `forbidden` | 403 | The admin lacks access to this record/action |
| `conflict` | 409 | The operation conflicts with current state |
| `not_connected` | 503 | The service is not configured on this deployment (Prompt 5 pending) |
| `server_error` | 500 | Unexpected failure |
| `network` | 0 | The request never reached the server |

The frontend maps these to honest, inline messages.

---

## 2. Session, environment and shell

### `GET /api/admin/session`

Reads the current admin session. Used by the shell to decide between the
console, a sign-in redirect, or a forbidden state.

```ts
{ ok: true, authenticated: true, admin: {
  id: string;
  email: string;
  fullName: string | null;
  role: "owner" | "operator" | "support";
}, environment: "development" | "staging" | "production" }
```

When not authenticated: `{ ok: true, authenticated: false }`.
When authenticated but not an admin: the shell renders a **403 forbidden**
state (the route may still return `authenticated: true` with
`role` indicating no admin access, or a `forbidden` error).

The **environment indicator** (Development / Staging / Production) is shown
prominently in the header so nobody mistakes staging/test data for
production. It is server-provided, never inferred client-side.

---

## 3. Overview

### `GET /api/admin/overview`

Aggregated metrics for the overview page. **All values are real backend
values** — the frontend renders loading/empty/error states, never invented
numbers. Optional fields are `null` when the backend has no data or the
provider does not expose the cost.

```ts
{
  ok: true,
  metrics: {
    registeredUsers: number | null,
    purchases: number | null,
    revenuePaise: number | null,        // null until a real payment exists
    generatedVideos: number | null,
    generationSucceeded: number | null,
    generationFailed: number | null,
    averageGenerationSeconds: number | null,   // null unless measured
    unresolvedJobs: number | null,            // queued/submitted/processing/needs_review
    outstandingReservations: number | null,   // credit holds not yet settled
    xaiCostPaise: number | null,             // only if provider cost is accessible
    r2StorageBytes: number | null,           // only if measured
    emailFailures: number | null
  },
  recentActivity: AdminActivity[],          // may be empty
  alerts: AdminAlert[]                       // may be empty
}
```

`AdminActivity`: `{ id, type, actor, summary, createdAt, href? }`.
`AdminAlert`: `{ id, level: "info" | "warning" | "danger", title, detail, createdAt, href? }`.

Charts (generation trend, etc.) are rendered from separate endpoints below
and show a truthful **"No data yet"** state when empty.

### `GET /api/admin/overview/generations-trend?range=7d|30d|90d`

Time-bucketed generation counts for the overview chart.

```ts
{ ok: true, points: { date: string; succeeded: number; failed: number }[] }
```

Empty `points` renders a "No generation data for this range yet" chart state.

---

## 4. Users

### `GET /api/admin/users?search=&status=&sort=&order=&page=&pageSize=`

Server-side search, filter, sort and pagination.

```ts
{ ok: true, users: AdminUser[], total: number, page: number, pageSize: number }
```

`AdminUser` (only necessary fields — **never passwords, tokens, or private
media**):

```ts
{
  id: string;
  fullName: string | null;
  email: string;
  emailVerified: boolean;
  status: "active" | "suspended";
  credits: number;
  lastActivityAt: string | null;
  createdAt: string
}
```

### `GET /api/admin/users/[id]`

Full user detail.

```ts
{
  ok: true,
  user: AdminUser & {
    businessName: string | null;
    products: Product[];          // the user's products (moderation fields)
    projects: ProjectSummary[];
    videos: VideoSummary[];
    purchases: Purchase[];
    ledger: CreditLedgerEntry[];
    supportNotes: SupportNote[]   // only if a secure notes feature exists
  }
}
```

`SupportNote`: `{ id, author, body, createdAt }` — only present when the
backend implements a secure notes feature; otherwise the section is absent.

### `POST /api/admin/users/[id]/suspend` and `POST /api/admin/users/[id]/unsuspend`

Suspend/unsuspend a user. **Only shown when the backend policy supports it**
(returns the route; the frontend shows the controls only if the action is
available). Both create an audit record. Response: `{ ok: true, user: AdminUser }`.

---

## 5. Creators and categories

### `GET /api/admin/creators?search=&category=&active=&page=&pageSize=`

The 50-creator catalog (10 categories × 5 default avatars).

```ts
{ ok: true, creators: AdminCreator[], total: number, page: number, pageSize: number }
```

`AdminCreator`:

```ts
{
  id: string;
  code: string;              // stable creator code (e.g. "AN")
  name: string;
  categorySlug: string;
  category: string;
  portraitUrl: string | null;   // signed R2 URL or null (portrait pending)
  testedLanguages: string[];
  active: boolean;
  assetHealth: "ready" | "portrait_pending" | "asset_missing";
  isDefault: true            // true for the protected 50; custom creators separate
}
```

### `GET /api/admin/creators/catalog-integrity`

**Computed from the database, not hardcoded.** The catalog integrity status.

```ts
{ ok: true, expected: 50, actual: number, perCategory: { slug: string; label: string; expected: number; actual: number }[] }
```

### `GET /api/admin/creators/[id]`

Creator profile/editor.

```ts
{ ok: true, creator: AdminCreator & {
  description: string;
  presentation: "feminine" | "masculine";
  visualDescription: string;
  setting: string;
} }
```

### `PATCH /api/admin/creators/[id]`

Edit creator metadata (name, description, tested languages, visual fields).
Response: `{ ok: true, creator: AdminCreator }`. **Cannot renumber avatars or
create a 51st default avatar** — the backend enforces the 50-roster invariant.

### `POST /api/admin/creators/[id]/activate` / `POST /api/admin/creators/[id]/deactivate`

Toggle active state. Response: `{ ok: true, creator: AdminCreator }`. Audited.

### `POST /api/admin/creators/[id]/portrait`

Replace an authorized portrait image (R2 upload handled by the backend).
Response: `{ ok: true, creator: AdminCreator }`. Audited.

### `GET /api/admin/categories`

```ts
{ ok: true, categories: { slug: string; label: string; creatorCount: number }[] }
```

`creatorCount` is computed from the database.

---

## 6. Products and moderation

### `GET /api/admin/products?search=&status=&page=&pageSize=`

User-submitted products with moderation status.

```ts
{ ok: true, products: AdminProduct[], total: number, page: number, pageSize: number }
```

`AdminProduct`:

```ts
{
  id: string;
  name: string;
  category: string;
  ownerId: string;
  ownerName: string | null;
  status: "approved" | "pending" | "rejected";
  moderationNote: string | null;
  assetHealth: "complete" | "missing_images" | "invalid_url";
  createdAt: string;
  updatedAt: string;
  projectCount: number | null;
}
```

### `GET /api/admin/products/[id]`

```ts
{ ok: true, product: AdminProduct & {
  description: string;
  benefits: string[];
  targetAudience: string;
  offer: string;
  url: string | null;
  images: string[];      // signed URLs or null
  ownerEmail: string;
} }
```

### `POST /api/admin/products/[id]/approve` / `POST /api/admin/products/[id]/reject`

Moderation actions. **Rejection/removal of unsafe/spam content requires a
`moderationNote` and creates an audit record.** Response:
`{ ok: true, product: AdminProduct }`.

### `DELETE /api/admin/products/[id]`

Remove a product. **Only for unsafe/spam content, with an audit record.**
Response: `{ ok: true }`. The frontend confirms with a clear reason.

---

## 7. Examples (homepage showcase assets)

### `GET /api/admin/examples`

The six approved public showcase assets.

```ts
{ ok: true, examples: AdminExample[] }
```

`AdminExample`:

```ts
{
  id: string;
  title: string;
  category: string;
  description: string;
  posterUrl: string | null;
  srcUrl: string | null;        // signed R2 URL or null
  durationSeconds: number | null;
  publicStatus: "published" | "unpublished" | "draft";
  rightsToPublish: boolean;     // confirmed right-to-publish evidence
  rightsEvidence: string | null;
  altText: string;
  updatedAt: string;
}
```

### `PATCH /api/admin/examples/[id]`

Edit title/category/alt text/public status. **If `rightsToPublish` is not
confirmed, the asset remains unpublished** — the backend enforces this; the
frontend warns and never publishes without rights evidence. Response:
`{ ok: true, example: AdminExample }`.

---

## 8. Generations (video job queue / monitor)

### `GET /api/admin/generations?status=&search=&page=&pageSize=`

The generation queue. `status` accepts: `queued`, `submitting`, `submitted`,
`processing`, `downloading`, `storing`, `completed`, `failed`,
`submission_unknown`, `needs_review`. `search` matches generation ID, user
ID, provider request ID and project ID.

```ts
{ ok: true, generations: AdminGeneration[], total: number, page: number, pageSize: number }
```

`AdminGeneration`:

```ts
{
  id: string;
  userId: string;
  userName: string | null;
  projectId: string | null;
  providerRequestId: string | null;
  status: GenerationStatus;
  stage: string;
  resolution: string;
  model: string;
  attemptCount: number;
  creditState: "none" | "reserved" | "captured" | "released";
  durationSeconds: number | null;
  error: string | null;
  createdAt: string;
  updatedAt: string;
}
```

`GenerationStatus` = `"queued" | "submitting" | "submitted" | "processing" |
"downloading" | "storing" | "completed" | "failed" | "submission_unknown" |
"needs_review"`.

### `GET /api/admin/generations/[id]`

Full generation trace and troubleshooting.

```ts
{ ok: true, generation: AdminGeneration & {
  timeline: GenerationEvent[];
  prompt: string | null;          // sanitized prompt
  scriptVersionLabel: string | null;
  scriptSpoken: string | null;    // approved script (masked where appropriate)
  retryState: "idle" | "retrying" | "blocked";
  nextPollAt: string | null;
  storage: { status: "pending" | "stored" | "failed"; url: string | null; bytes: number | null };
  creditHistory: CreditHoldEntry[];
  errorCode: string | null;
  errorDetail: string | null;     // safe diagnostic detail
  retryable: boolean;
} }
```

`GenerationEvent`: `{ id, at, stage, detail, status }`.
`CreditHoldEntry`: `{ at, action: "reserved" | "captured" | "released" | "adjusted", amount, note? }`.

### `POST /api/admin/generations/[id]/retry`

Retry a generation. **Only when `retryable: true`** — the backend's
idempotency/reconciliation rules decide safety. The frontend never blindly
resubmits an uncertain (`submission_unknown`) provider request. Response:
`{ ok: true, generation: AdminGeneration }`.

### `POST /api/admin/generations/[id]/credits/adjust`

Release or adjust credits for a generation **only via an audited database
function**. Request: `{ action: "release" | "adjust", amount?: number, reason: string }`.
Response: `{ ok: true, generation: AdminGeneration }`. Requires reason +
confirmation; creates an audit record.

---

## 9. Payments

### `GET /api/admin/payments?status=&search=&page=&pageSize=`

Dodo payments / webhook / purchase list.

```ts
{ ok: true, payments: AdminPayment[], total: number, page: number, pageSize: number }
```

`AdminPayment`:

```ts
{
  id: string;                    // internal purchase id
  dodoOrderId: string | null;    // Dodo checkout/payment id
  userId: string;
  userName: string | null;
  packageId: string;
  packageName: string;
  amountPaise: number;
  currency: "INR";
  status: "pending" | "succeeded" | "failed" | "refunded" | "disputed";
  webhookVerified: boolean;
  webhookEventId: string | null;
  fulfillmentStatus: "pending" | "fulfilled" | "failed";
  refundState: "none" | "pending" | "refunded" | "partial";
  chargebackState: "none" | "open" | "lost" | "won";
  createdAt: string;
  updatedAt: string;
}
```

### `GET /api/admin/payments/[id]`

```ts
{ ok: true, payment: AdminPayment & {
  invoiceUrl: string | null;
  metadata: Record<string, string> | null;
} }
```

No card data, tax lines or provider secrets are ever returned.

### `POST /api/admin/payments/[id]/refund`

Issue a refund (full). The authoritative state arrives via the Dodo
`refund.succeeded` webhook. Response: `{ ok: true, payment: AdminPayment }`.
Audited.

---

## 10. Credits (wallet lookup and adjustment)

### `GET /api/admin/credits?search=`

Wallet lookup by user (search matches user id / email / name).

```ts
{ ok: true, wallets: AdminWallet[] }
```

`AdminWallet`: `{ userId, userName, email, credits, holds, updatedAt }`.

### `GET /api/admin/credits/[userId]`

Immutable transaction ledger + holds/reservations for one wallet.

```ts
{ ok: true, wallet: AdminWallet & {
  ledger: CreditLedgerEntry[];
  holds: CreditHoldEntry[];
  discrepancy: number | null;    // ledger sum vs wallet balance; null if reconciled
} }
```

A non-zero `discrepancy` surfaces as an alert.

### `POST /api/admin/credits/[userId]/adjust`

Admin adjustment. **Requires `reason`, `confirmation` and creates an audit
log.** Direct edits to balance fields are not possible — balance changes only
through the ledger.

Request: `{ delta: number; reason: string; confirmation: boolean }`.
Response: `{ ok: true, wallet: AdminWallet }`.

### `POST /api/admin/credits/reconcile`

Atomic reconciliation: recompute wallet balances from the ledger and surface
discrepancies as alerts. Response:
`{ ok: true, discrepancies: { userId, expected, actual, difference }[] }`.

---

## 11. Packages

### `GET /api/admin/packages`

The four fixed launch packages with Dodo mapping.

```ts
{ ok: true, packages: AdminPackage[] }
```

`AdminPackage`:

```ts
{
  id: "mini" | "creator" | "growth" | "agency";
  name: string;
  credits: number;
  pricePaise: number;
  currency: "INR";
  dodoProductId: string | null;
  dodoPriceId: string | null;
  active: boolean;
}
```

### `PATCH /api/admin/packages/[id]`

Edit a package (e.g. Dodo mapping, active state). **Any edit shows an explicit
warning and relies on server validation — the frontend price never overrides
server truth.** Response: `{ ok: true, package: AdminPackage }`. Audited.

**No subscriptions.** The four packages are one-time only.

---

## 12. Testimonials

### `GET /api/admin/testimonials?status=&page=&pageSize=`

The five supplied testimonial records for owner review.

```ts
{ ok: true, testimonials: AdminTestimonial[], total: number, page: number, pageSize: number }
```

`AdminTestimonial`:

```ts
{
  id: string;
  name: string;
  quote: string;
  rating: number | null;
  status: "pending_verification" | "verified" | "rejected";
  consentReference: string | null;
  verifiedOn: string | null;
  reviewedBy: string | null;
  reviewNote: string | null;
}
```

Default publication state is `pending_verification` (or `unpublished`) until
the owner confirms authenticity and public-use authorization.

### `POST /api/admin/testimonials/[id]/verify`

Mark verified **only with an evidence/consent record or owner attestation**
recorded in the audit trail. Request:
`{ consentReference: string; note?: string }`. Response:
`{ ok: true, testimonial: AdminTestimonial }`.

### `POST /api/admin/testimonials/[id]/reject`

Reject with a note. Response: `{ ok: true, testimonial: AdminTestimonial }`.

### `GET /api/admin/brand-strip`

Brand strip management — distinguishes text references from actual
customers/partners.

```ts
{ ok: true, authorized: boolean, names: string[], disclaimer: string | null }
```

`authorized` stays `false` until the owner supplies written proof +
authorization. The admin can record authorization (audited) but never labels a
brand as a Pixelise customer without evidence.

### `POST /api/admin/brand-strip/authorize`

Record owner authorization for the brand strip. Request:
`{ attestation: string }`. Response: `{ ok: true, authorized: boolean }`.

---

## 13. Emails

### `GET /api/admin/emails?status=&page=&pageSize=`

Email outbox / delivery status. **No message secrets are exposed.**

```ts
{ ok: true, emails: AdminEmail[], total: number, page: number, pageSize: number }
```

`AdminEmail`:

```ts
{
  id: string;
  template: string;
  recipient: string;           // masked where appropriate
  eventId: string | null;      // provider event id
  providerId: string | null;   // provider message id
  status: "queued" | "sent" | "failed";
  attemptCount: number;
  error: string | null;
  createdAt: string;
  updatedAt: string;
}
```

### `POST /api/admin/emails/[id]/retry`

Retry a failed delivery. Response: `{ ok: true, email: AdminEmail }`.

---

## 14. Settings

### `GET /api/admin/settings`

A safe subset of operational settings. **Secrets remain in the hosting
environment/Vault and are never returned or rendered.**

```ts
{ ok: true, settings: {
  siteName: string;
  supportEmail: string | null;
  publicContent: {
    testimonialsPublished: boolean;
    brandStripAuthorized: boolean;
    examplesPublished: boolean;
  };
  operational: {
    generationRetentionDays: number;
    creditHoldExpiryHours: number;
    maintenanceMode: boolean;
  };
  secretsConfigured: { supabase: boolean; dodo: boolean; xai: boolean; r2: boolean; resend: boolean }
} }
```

`secretsConfigured` reports **presence only** — never the secret values.

### `PATCH /api/admin/settings`

Update safe operational toggles / public content configuration. Request is the
same safe subset (no secret fields). Response: `{ ok: true, settings: … }`.
Audited.

---

## 15. Audit log

### `GET /api/admin/audit?resource=&page=&pageSize=`

The timestamped audit trail of every significant admin action.

```ts
{ ok: true, entries: AuditEntry[], total: number, page: number, pageSize: number }
```

`AuditEntry`: `{ id, actor, action, resource, resourceId, detail, ip, createdAt }`.

---

## 16. What Prompt 5 owns

- All `/api/admin/*` routes, admin authorization (role check + 403), and the
  Supabase data layer behind them.
- The environment indicator value (development/staging/production).
- The 50-creator catalog invariant enforcement (no renumbering, no 51st).
- Credit adjustment audit functions; package server validation; testimonial
  verification with consent records; brand-strip authorization attestation.
- Dodo webhook verification, refunds and dispute reconciliation.
- All metric values — the overview renders only real backend numbers.

This document may be revised by Prompt 5; the admin frontend must keep working
against the revised contract.

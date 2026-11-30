# Pixelise Studio — frontend ↔ API contract

Status: **frontend contract frozen for Prompt 5 to implement.** Every client call
in this document points at a real route that Prompt 5 must create. Until then
those routes return 404, and the Studio shows a truthful "not connected" error
instead of fake data or a mock success.

Scope: the authenticated customer app (Pixelise Studio). Admin screens and the
production backend are out of scope for Prompt 3 and belong to Prompt 5.

---

## 1. Transport and conventions

- All requests are JSON: `Content-Type: application/json`, `Accept:
  application/json`. Responses share one envelope:
  `{ ok: true, … } | { ok: false, error, message?, fieldErrors?, … }`.
- **The frontend never shows success unless `res.ok && body.ok === true`.**
- **No fake/demo records, no mock adapters.** Genuine empty, loading and error
  states. Where the backend has no data, the response is a real empty list —
  not a fabricated one.
- Auth is the Prompt 2 cookie session (httpOnly, `@supabase/ssr`). No
  `localStorage` session. The Studio shell calls `GET /api/studio/session` to
  decide whether to render the app or send the user to sign in.
- Cross-user access is enforced by the backend (Prompt 5). The frontend treats
  `403` as "not available to you" and `404` as "not found"; both render a
  permission/not-found state, never a fabricated record.
- **Optimistic UI is used only for reversible, non-financial changes** (e.g.
  dismissing a notice). Payment, credit consumption and video success are
  **never** marked optimistically — they wait for the server's truth.

### Error envelope

| `error` | HTTP | Meaning |
| --- | --- | --- |
| `validation` | 400 | `fieldErrors` map, keyed by field |
| `not_found` | 404 | The record does not exist or belongs to another user |
| `forbidden` | 403 | You do not have access to this record |
| `conflict` | 409 | The operation conflicts with current state (e.g. job already running) |
| `insufficient_credits` | 402 | Not enough credits to start generation |
| `rate_limited` | 429 | `retryAfterSeconds` supplied |
| `not_connected` | 503 | The service is not configured on this deployment (Prompt 5 pending) |
| `server_error` | 500 | Unexpected failure |
| `network` | 0 | The request never reached the server |

The frontend maps these to honest, inline messages. Toasts are supplemental
only — every error is also inline.

---

## 2. Session and shell

### `GET /api/studio/session`

Reads the current session and the user's Studio profile. Does **not** create a
session. Used by the shell to decide between the app and a sign-in redirect.

```ts
{ ok: true, authenticated: true, user: { id: string; email: string; fullName: string | null; credits: number } }
```

When not authenticated:

```ts
{ ok: true, authenticated: false }
```

If the route is unavailable (Prompt 5 not connected): the shell treats it as
"cannot confirm a session" and shows the sign-in prompt rather than assuming a
session.

### `GET /api/studio/me`

Current user profile + credit balance. Same shape as `session.user` plus
optional profile fields.

```ts
{ ok: true, user: { id, email, fullName, businessName, credits } }
```

---

## 3. Credits and purchases

### `GET /api/studio/credits`

```ts
{
  ok: true,
  credits: number,
  packages: CreditPackage[],   // the four real packs from src/config/packages.ts
  ledger: CreditLedgerEntry[]  // server-provided, may be empty
}
```

`CreditLedgerEntry`:

```ts
{ id, type: "purchased" | "reserved" | "consumed" | "released" | "adjusted",
  amount: number, balanceAfter: number, createdAt: string, note?: string }
```

The four packages are **rendered from the server** (seeded from
`src/config/packages.ts` in Prompt 4). The frontend never invents a price.

### `POST /api/studio/checkout`

Starts a Dodo Payments one-time checkout for a package. The frontend sends only
the package id; **the price is never created client-side**.

Request: `{ packageId: "mini" | "creator" | "growth" | "agency" }`

Response:

```ts
{ ok: true, checkoutUrl: string }
```

The frontend redirects to `checkoutUrl`. On failure: `not_connected`,
`server_error`, or a `conflict` if the package is unavailable.

### `GET /api/studio/purchases`

```ts
{ ok: true, purchases: Purchase[] }
```

`Purchase`:

```ts
{ id, packageId, packageName, amountPaise, currency: "INR",
  status: "pending" | "succeeded" | "failed" | "refunded",
  createdAt: string, dodoOrderId?: string,
  invoiceUrl?: string | null }   // only if a real invoice exists — never fabricated
```

Status is shown truthfully: pending, succeeded, failed, refunded. No invoice
link is shown unless the server provides one.

---

## 4. Products

### `GET /api/studio/products`

```ts
{ ok: true, products: Product[] }
```

`Product`:

```ts
{ id, name, category, description, pricePaise, currency: "INR",
  benefits: string[], targetAudience, offer, url,
  coverImage: string | null, images: string[],   // R2 signed URLs or null
  createdAt: string, updatedAt: string,
  projectCount: number | null }
```

Search/sort/filter are applied server-side from real database properties
(`name`, `category`, `createdAt`). The frontend sends query params and renders
what comes back.

### `POST /api/studio/products`

Create a product. Request:

```ts
{
  name: string,               // 2–120
  category: string,           // 1–60
  description: string,        // ≤ 2000, optional
  pricePaise: number | null,  // nullable; never a made-up price
  currency: "INR",
  benefits: string[],         // user-provided only — never invented
  targetAudience: string,     // ≤ 200, optional
  offer: string,              // ≤ 200, optional
  url: string | null,         // nullable, validated
  images: string[]            // already-uploaded R2 keys (from upload step)
}
```

Response: `{ ok: true, product: Product }`. Validation errors come back as
`fieldErrors`.

### `GET /api/studio/products/[id]`

`{ ok: true, product: Product }`. `404`/`403` handled by the frontend.

### `PATCH /api/studio/products/[id]`

Partial update. Same field set, all optional. Response:
`{ ok: true, product: Product }`.

### `DELETE /api/studio/products/[id]`

`{ ok: true }`. The frontend confirms first. `403`/`404` → permission/not-found
state.

### `POST /api/studio/products/import`

Import a product from a URL (Shopify/WooCommerce/general public URL where safe
and supported). The backend fetches and extracts; the response is **reviewable
before saving**.

Request: `{ url: string }`

Response:

```ts
{
  ok: true,
  draft: {
    name: string | null, category: string | null, description: string | null,
    pricePaise: number | null, currency: "INR",
    benefits: string[], targetAudience: string | null,
    offer: string | null, url: string, images: string[]
  }
}
```

The user edits and confirms; the frontend then calls `POST /api/studio/products`
with the reviewed values. **The frontend never invents extracted data** — if a
field is `null`, it is left blank for the user to fill.

### `POST /api/studio/products/upload`

Upload product images. The backend returns R2 keys (signed URLs are minted at
read time by Prompt 5).

Request: `{ images: { name: string; type: string; size: number }[] }` (file
metadata; the actual bytes go through the backend's upload mechanism in
Prompt 5).

Response: `{ ok: true, images: string[] }` (R2 keys). The frontend shows upload
progress per file and the supported types/size limits from the backend contract.

---

## 5. Create-ad wizard and generation

The wizard is a **draft** held client-side (and durable in a safe store when
Prompt 5 implements draft persistence). The final generation is a server job
with a real job id. **Script generation consumes zero video credits.**

### `POST /api/studio/script/generate`

Generate a script with Grok text API through the backend. Consumes **no**
credits.

Request:

```ts
{
  product: { name, description, benefits, offer, pricePaise, url },
  objective: "sales" | "brand" | "demo" | "offer",
  format: string,
  creatorId: string,
  language: string,
  style: "friendly" | "energetic" | "informative" | "professional",
  hook?: string
}
```

Response:

```ts
{
  ok: true,
  script: {
    hook: string,
    spoken: string,           // complete 15-second spoken script
    visualDirection: string,
    productAction: string,
    cta: string,
    warnings: string[]        // claim warnings for unsubstantiated claims
  }
}
```

`warnings` lists any unsubstantiated product/health/financial claims the model
generated. The frontend **blocks** false claims until edited/verified and
clearly distinguishes a fictional AI creator presentation from a real consumer
testimony.

### `POST /api/studio/script/versions`

Save a script version (a regenerate or an edit). Request:

```ts
{ script: Script, label?: string }
```

Response: `{ ok: true, versionId: string, version: number }`.

### `POST /api/studio/jobs`

Start a generation job. **Consumes 1 credit, server-side, only on success.**
The frontend checks the balance first and never double-charges on retry.

Request:

```ts
{
  productId: string,
  projectId?: string | null,
  objective: "sales" | "brand" | "demo" | "offer",
  format: string,
  creatorId: string,
  language: string,
  style: "friendly" | "energetic" | "informative" | "professional",
  scriptVersionId: string,    // an approved, locked version
}
```

Response: `{ ok: true, jobId: string, status: JobStatus }`.

On `insufficient_credits` the frontend sends the user to `/credits` and
**preserves the draft**.

### `GET /api/studio/jobs/[id]`

Job status. Used for polling/Realtime fallback.

```ts
{
  ok: true,
  job: {
    id: string,
    status: JobStatus,
    stage: JobStage,
    progress: number | null,   // only when the provider reports a trustworthy %
    projectId: string | null,
    videoId: string | null,    // set once Completed
    error: string | null,
    retryable: boolean,        // backend says whether retry is safe
    createdAt: string,
    updatedAt: string
  }
}
```

`JobStatus` = `"queued" | "running" | "completed" | "failed" | "needs_review"`.
`JobStage` = `"queued" | "preparing" | "submitted" | "generating" | "retrieving" | "saving" | "completed" | "failed" | "needs_review"`.

The frontend renders the **real** stage; it **never** invents a percentage. It
polls with backoff (and uses Supabase Realtime with a polling fallback) and
recovers after a refresh/reconnect. The job continues when the browser closes.

### `POST /api/studio/jobs/[id]/retry`

Retry a failed job. Response: `{ ok: true, jobId: string, status: JobStatus }`.
**Only shown when the backend reports `retryable: true`.** Retry does not
consume a second credit unless the backend starts a genuinely new job.

### `GET /api/studio/videos/[id]`

Video detail + a short-lived signed R2 download URL.

```ts
{
  ok: true,
  video: {
    id, jobId, projectId, status,
    url: string,               // short-lived signed R2 URL (expires)
    posterUrl: string | null,
    durationSeconds: number,
    resolution: string,        // validated from the asset, e.g. "720p"
    aspectRatio: string,       // e.g. "9:16"
    format: string,            // e.g. "MP4"
    createdAt: string,
    creatorId, productId, scriptVersionId
  }
}
```

The frontend validates the actual metadata before displaying it and never
claims features (subtitles, editing) that Prompt 5 has not implemented.

---

## 6. Projects and videos (library)

### `GET /api/studio/projects`

```ts
{ ok: true, projects: Project[] }
```

`Project`:

```ts
{ id, name, productId, productName, creatorId, creatorName,
  status: "draft" | "generating" | "completed" | "failed",
  generations: number, createdAt: string, updatedAt: string }
```

### `GET /api/studio/projects/[id]`

```ts
{
  ok: true,
  project: Project & {
    scripts: ScriptVersion[],   // versions + approved flag
    generations: Video[],       // outputs for this project
    settings: { objective, format, language, style, creatorId }
  }
}
```

### `GET /api/studio/videos`

```ts
{ ok: true, videos: VideoSummary[] }
```

`VideoSummary` = the video fields minus the signed URL (`url` omitted) plus
`status` and a `posterUrl`. Search/sort/filter server-side from real properties.

### `POST /api/studio/videos/[id]/variation`

Create another variation as a new generation (requires another credit after
confirmation). Request: `{ scriptVersionId: string }`. Response:
`{ ok: true, jobId: string, status: JobStatus }`.

---

## 7. Settings and help

### `GET /api/studio/settings/profile` / `PATCH /api/studio/settings/profile`

Profile fields: `fullName`, `businessName`. Response:
`{ ok: true, user: { …profile } }`. Account deletion request:
`POST /api/studio/settings/profile/delete-request` (only if implemented; the
frontend shows the route only when the backend supports it).

### `GET /api/studio/settings/notifications` / `PATCH /api/studio/settings/notifications`

```ts
{
  ok: true,
  preferences: {
    transactional: boolean,   // cannot be disabled — required for security/transaction
    productNews: boolean,     // optional, user-controlled
    updates: boolean          // optional, user-controlled
  }
}
```

Transactional messages are shown as **required and locked** with an accurate
explanation; optional emails are toggles.

### Help
The `/help` page links to the real contact route (`/contact`) and offers
troubleshooting for failed generation, credits, pending payment and media
download. No fake support inbox.

---

## 8. What Prompt 5 owns

- All `/api/studio/*` routes, the Dodo checkout, R2 signed URLs, the
  generation job pipeline (Grok via xAI), and the Supabase data layer.
- Draft persistence (a safe durable store for wizard drafts).
- Cross-user access enforcement (RLS) behind the `403`/`404` responses.
- The four credit packages seeded from `src/config/packages.ts` and the credit
  ledger.

This document may be revised by Prompt 5; the Studio frontend must keep working
against the revised contract.

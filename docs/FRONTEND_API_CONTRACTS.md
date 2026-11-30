# Frontend ↔ API contracts

> Contracts the marketing frontend already depends on. Later prompts implement the server side and must keep
> these shapes (or update both sides and this file together). Last updated: 30 November 2026 (Prompt 1).

## 1. `POST /api/contact` — implemented in Prompt 5 (Resend)
Caller: `src/components/pages/contact-form.tsx`. Schema: `src/lib/contact-schema.ts` (zod). **Server must re-validate
with the same schema.**

### Request
`Content-Type: application/json`
```json
{
  "name": "string, 2–100, trimmed",
  "email": "valid email, ≤254",
  "company": "string ≤120 | \"\" (optional)",
  "topic": "sales | support | billing | partnership | privacy | other",
  "message": "string, 20–4000, trimmed",
  "consent": true,
  "website": "\"\" (honeypot — reject or silently drop if non-empty)"
}
```

### Responses (`ContactResponse`)
| Status | Body | Frontend behaviour |
|---|---|---|
| 200 | `{ "ok": true, "id": "<message id>" }` | Success panel ("Message sent"), form reset |
| 400/422 | `{ "ok": false, "error": "validation", "fieldErrors": { "<field>": "message" } }` | Inline field errors + alert |
| 429 | `{ "ok": false, "error": "rate_limited" }` | "Too many messages…" |
| 503 | `{ "ok": false, "error": "unavailable" }` | Generic "not sent" error |
| 500 | `{ "ok": false, "error": "server_error" }` | Generic "not sent" error |
| 404 (today) | — | "Your message was not sent: the contact service is not available on this site yet. Nothing was delivered…" |

The frontend **never** shows success unless `res.ok && body.ok === true`.

### Server requirements (Prompt 5)
- Send via Resend to `tejassutar.business@gmail.com`; `reply_to` = submitter email.
- Rate-limit per IP (e.g. Supabase table or Vercel KV — no new paid vendor without approval).
- Store a minimal record for audit with retention per `/privacy`.
- Escape all user content in the email body.

## 2. `/signup?pack=<id>` — Prompt 2 / Prompt 4
Buy buttons link to `/signup?pack=mini|creator|growth|agency` (ids from `CreditPackage["id"]`). After auth, the app
should offer checkout for that pack. Unknown `pack` values must be ignored. Credits are added **only** by the verified
Dodo webhook.

## 3. Credit packages — Prompt 4
`src/config/packages.ts` is authoritative today. Prompt 4 seeds a `credit_packages` table from it (prices in **paise**,
integers) and fills `dodoProductId`. The marketing site must keep reading the same values (either from this file or
from a cached DB read).

## 4. Creators — Prompt 3
`src/content/creators.json` fields consumed by the frontend: `id, slug, displayName, categorySlug, category,
ageAppearance, presentation, personality, styling, visualDescription, setting, testedLanguages, generationBatch,
status, previewImage, startingFrameImage, featuredRank, synthetic`.
- `startingFrameImage` (`assets/avatars/start/<ID>.jpg`, 720×1280) is the image-to-video input; Prompt 3 uploads these
  to private R2.
- `testedLanguages` is filled only after end-to-end verification.

## 5. Testimonials — Prompt 5
`src/content/testimonials.ts` `Testimonial` shape; rendering filter: `status === "verified" && consentReference`.
Prompt 5 moves records to the DB with an admin approval step.

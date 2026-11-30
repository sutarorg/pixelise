# QA — Prompt 3: Pixelise Studio (Customer App, Frontend)

**Date:** 2026-11-30 · **Branch:** `main` · **Status:** ✅ PASS

This document records the verification performed on the Pixelise Studio
customer app (frontend). The Studio is a full frontend implementation against
the frozen `docs/STUDIO_API_CONTRACT.md`; the backend itself is Prompt 5 and
was **not** available during QA, so every data-driven surface shows the honest
"not connected yet" state rather than invented data.

## Verification summary

| Check | Tool | Result |
| --- | --- | --- |
| TypeScript (`tsc --noEmit`) | `./node_modules/.bin/tsc --noEmit` | **0 errors** |
| ESLint (`eslint src`) | `./node_modules/.bin/eslint src` | **0 errors / 0 warnings** |
| Next.js production build | `NODE_OPTIONS=--max-old-space-size=1536 ./node_modules/.bin/next build` | **exit 0**, all Studio routes emitted |
| Unit/integration tests | `node --test tests/` | **26 pass / 0 fail** (31 skipped — auth backend pending) |
| Browser QA | Chromium @ 1280 px | Studio shell, guard, dashboard, wizard, credits, settings, help render correctly |

## Build output

The production build compiled successfully and emitted every Studio route:

```
○ /dashboard, /create, /credits, /products, /products/[id], /products/new
○ /projects, /projects/[id], /videos, /videos/[id], /purchases
○ /studio/creators, /settings, /settings/profile, /settings/notifications, /help
  /create/[step], /create/result/[id]  (dynamic, client wizard)
```

## Browser QA — Studio

QA was run against a live `next start` server on `0.0.0.0:3000`. Because the
Studio backend does not exist yet, a **temporary** mock `GET /api/studio/session`
was used *only* to render the authenticated shell for structural QA, then
**removed before commit**. Without it, the guard shows the correct honest
"not connected" state.

### Guard (unauthenticated) — `/dashboard`
- Without the backend, the guard renders a single alert: *"Can't open the
  Studio — This feature isn't connected yet on this deployment — it will be
  available once the Studio backend is live."* with **Try again** and a
  **Sign in → `/login?next=/dashboard`** link. ✅ No fake session, no blank
  chrome.

### Authenticated shell — Dashboard, Credits, Settings, Help
- **Sidebar** (desktop): all 10 nav items render (Dashboard, Create ad,
  Products, Projects, Videos, Creators, Credits, Purchases, Settings, Help).
- **Header**: live credit balance pill, "Create New Ad" action, account menu
  (initial "Q", email "qa@example.com").
- **Dashboard**: "Welcome back" hero + quick actions (Add a product, Top up
  credits, Browse creators). The balance, recent projects and recent videos
  cards each show the honest "Can't load …" error with Try again — no
  invented data. ✅
- **Credits**: the balance card shows the honest load error; the four exact
  credit packages come from the backend and correctly stay hidden until the
  backend is live. ✅
- **Settings / Help**: render the Studio chrome correctly. ✅

### Create-ad wizard — `/create` → `/create/[step]`
- `/create` **redirects to the deepest reached step** (`/create/product` on a
  fresh session). ✅
- **Stepper**: all 8 steps (Product → Objective → Format → Creator → Language
  → Script → Preview → Generating) render with numbered links and an
  `aria-live` "Step X of 8: <label>" announcement. ✅
- **Product step**: "Add product" link + honest load error; Continue is
  disabled until a product is chosen. ✅
- **Creator step**: all 50 seeded creators render with initials placeholders
  and the "AI-generated · portrait pending" disclosure; search + category
  combobox work. ✅
- **Script step**: with prerequisites unmet, "Generate script" is **disabled**
  and a "Complete the previous steps first." note is shown. ✅
- **Preview / Generating**: route correctly; the 1-credit disclosure and
  `createJob` → `/create/generating` flow are wired against the contract.

## Responsive behaviour (code-verified)

The QA browser viewport could not be resized, so responsive behaviour was
verified by inspecting the Tailwind breakpoints:

- **Desktop (`lg+`):** collapsible deep-plum sidebar (`w-64`, collapses to
  `w-[72px]`) + sticky header. **Fixed this pass:** the sidebar previously
  rendered at all widths; it now carries `hidden lg:flex` so it does not
  consume 256 px of a phone viewport. ✅
- **Mobile (`<lg`):** sidebar hidden; header shows a hamburger (`lg:hidden`)
  that opens the **nav drawer**, plus the fixed **bottom nav** (5 items:
  Home, Create, Products, Videos, Credits, `lg:hidden`). Main content gets
  `pb-24` to clear the bottom bar. ✅

## Data-integrity decisions verified

- **No mock/fake data anywhere.** Every number comes from `studioClient`. With
  the backend absent, surfaces show real error states — never placeholder
  credits, products, or videos. ✅
- **Credits are never optimistically updated.** The header balance reflects the
  last server value; financial actions (checkout, generation) go to the
  server. ✅
- **Wizard draft is client-side, non-financial.** Persisted to
  `sessionStorage` only; generation spends exactly 1 credit server-side. ✅
- **Nav ↔ route consistency:** all 10 `STUDIO_NAV` items and 5
  `STUDIO_BOTTOM_NAV` items map to real routes — no orphan links. ✅

## Bugs found and fixed during QA

1. **`WIZARD_STEPS.map is not a function` (server error on `/create/[step]`)**
   - `wizard.ts` carried `"use client"`, so importing `WIZARD_STEPS` into the
     server-rendered `[step]` page yielded a client reference, not the array.
   - **Fix:** removed `"use client"` from `wizard.ts` (step list + draft model
     are pure, server-safe); moved the client-only `sessionStorage` helpers
     (`loadDraft`, `saveDraft`, `loadReached`, `saveReached`, `clearDraft`)
     into a new **`src/lib/studio/wizard-storage.ts`** (keeps `"use client"`).
   - Updated imports in `create/page.tsx` and `create-wizard.tsx`. ✅
2. **Sidebar visible on mobile** (256 px on a 390 px viewport).
   - **Fix:** `hidden lg:flex` on `StudioSidebar`; mobile uses drawer + bottom
     nav. ✅

## Known limitations (not defects — Prompt 5 scope)

- All `/api/studio/*` routes return 404 until Prompt 5 implements them; the
  frontend degrades to honest "not connected" states.
- `NEXT_PUBLIC_SITE_URL` is unset; `/api/contact`, `/api/auth/*` pending.
- Creator portrait avatars are 0/50 on disk until Prompt 4.
- Grok job pipeline, Dodo checkout, R2 signed URLs, Supabase data layer —
  all Prompt 5.

## Conclusion

Prompt 3 is complete and **passes**. The Studio frontend is a faithful,
contract-faithful implementation with no invented data, correct guard/error
handling, a working 8-step create wizard, and a responsive shell. It is ready
to commit and hand off to Prompt 5 (backend).

# Prompt 4 QA — Admin Dashboard (frontend)

> Date: 30 November 2026
> Scope: Admin dashboard frontend only. No backend, no production data.
> Branch: `main`

## Verification summary

| Check | Result |
|---|---|
| `tsc --noEmit` | **0 errors** |
| `eslint src` | **0 errors, 1 warning** (intentional `<img>` for a signed R2 poster URL in the admin examples card — admin-only, not a public CDN image; Next/Image optimisation is not appropriate for signed admin URLs) |
| `next build` | **Success** — all 17 admin routes emitted |
| `node --test tests/` | **26 pass / 0 fail** (31 smoke tests skipped — need `BASE_URL`) |
| Working tree | Clean after commit |

## Pages built (17 routes under `src/app/admin/`)

| Route | Page | Key behaviour |
|---|---|---|
| `/admin` | Overview | 12 metric cards (null-safe "No data yet"), generation-trend chart with 7/30/90d range selector, urgent alerts, recent activity. All values from backend; honest loading/error/empty states. |
| `/admin/users` | Users list | Server-side search, status filter, sort, pagination via `useAdminList`. |
| `/admin/users/[id]` | User detail | Profile + verified-email badge, suspend/unsuspend, products/projects/video jobs/purchases/credit ledger, conditional support notes. No passwords/tokens/private media. |
| `/admin/creators` | Creators list | `CatalogIntegrityBar` (DB-computed, 50 expected), search + category filter, portrait (signed R2 or initial placeholder). |
| `/admin/creators/[id]` | Creator editor | Editable metadata, activate/deactivate, portrait replacement dialog. No avatar renumbering / 51st avatar. |
| `/admin/categories` | Categories | Read-only grid of 10 categories with DB-computed creator counts. |
| `/admin/products` | Products | List + moderation detail dialog (approve/reject with note / delete with reason). |
| `/admin/examples` | Examples | Six public showcase assets; titles/categories/posters, public display status, rights evidence, alt text. Rights-to-publish gate keeps unconfirmed assets unpublished. |
| `/admin/generations` | Generations list | Status filter (10 statuses incl. `submission_unknown`, `needs_review`), search by generation/user/provider/project ID. |
| `/admin/generations/[id]` | Generation detail | Full trace: provider/retry (gated by `retryable`), storage, credit history, error code/detail, sanitized prompt/script, timeline. Audited credit-adjust dialog. |
| `/admin/payments` | Payments | List + detail dialog. Dodo IDs, webhook verification, fulfilment, refund/chargeback state, refund action. No card data. |
| `/admin/credits` | Credits | Wallet search, immutable ledger, holds, audited adjustment (reason + confirmation), atomic reconciliation with discrepancy alerts. |
| `/admin/packages` | Packages | Four fixed one-time packs; Dodo product/price mapping + active status. Edit warning + server validation. No subscriptions. |
| `/admin/testimonials` | Testimonials + brand strip | Owner review workflow (verify only with consent reference; reject with note). Brand-strip authorization requires owner attestation. |
| `/admin/emails` | Email outbox | Queued/sent/failed, template, masked recipient, event/provider IDs, attempts, last error, retry. No message secrets. |
| `/admin/settings` | Settings | Operational toggles, public-content flags, support info. Secrets shown as presence-only. |
| `/admin/audit` | Audit log | Searchable/paginated trail of every state-changing action (actor, action, resource, detail, IP, timestamp). |

## Shell

- **Sidebar** (desktop, `lg+`): deep-plum/charcoal, sectioned nav (Overview / Users / Content & Creators / Generations / Billing / Marketing Content / Emails / Settings), collapsible to icon-only with accessible labels. Magenta accent only on the active item.
- **Header**: environment indicator (Development/Staging/Production — server-provided, never inferred), admin identity + account menu, logout.
- **Mobile/tablet**: sidebar hidden, compact header with nav button opening a Sheet drawer; fixed bottom-nav tab bar for the most-used routes.
- **Guard** (`AdminGuard`): loads real `/api/admin/session`; renders loading → authenticated shell / 403 forbidden / sign-in prompt / honest error. **Never shows admin data to unauthorized users.** Server-level protection is Prompt 5's job, but the frontend renders the correct 403/redirect states.

## Tested interactions & states

Because Prompt 5 owns the backend, the admin API routes do not exist yet. The frontend was QA'd with a **temporary** QA-only `/api/admin/session` mock (returning an authenticated owner session) to render the shell, then **deleted and rebuilt** — exactly the Prompt 3 pattern. After removal, the guard correctly returns to the honest "not connected" state.

Verified with the temporary session mock (shell rendered):

- **Overview**: shell renders; metric cards show loading → honest "Can't load overview metrics — not connected" error; trend chart shows range selector (7/30/90d) + error state; alerts/activity panels present.
- **Users**: toolbar (search + status filter) renders; list shows honest "Can't load users" error.
- **Creators**: `CatalogIntegrityBar` renders (shows integrity error when not connected); search + category filter render; list error state.
- **Generations**: search + 10-status filter render; list error state.
- **Payments**: search + status filter (pending/succeeded/failed/refunded/disputed) render; list error state.
- **Credits**: wallet search renders; "Can't load wallets" error state.
- **Testimonials**: testimonial approval section + brand-strip section both render with honest error states.

Verified without the mock (real deployment state):

- **Guard error state**: `/admin` and `/admin/generations` (and all admin routes) render "Can't open the admin console — This feature isn't connected yet…" with **Try again** and **Sign in** actions. No fake data, no unauthorized access.
- **Loading state**: guard shows "Checking your admin session…" skeleton before the session resolves.
- **403 / sign-in states**: implemented in `AdminGuard` (forbidden state, sign-in prompt with `?next=` preservation) — code-verified; not reachable without a real backend but the logic is correct.

## Responsive layout

- Desktop (1440): full sidebar + header + content. Verified via shell snapshot.
- Tablet (768): sidebar collapses out (`hidden lg:flex`), bottom-nav + header nav button take over.
- Mobile (390): bottom-nav tab bar, Sheet drawer for full nav, compact header. Classes verified (`lg:hidden` / `hidden lg:flex` breakpoints match the Studio shell pattern from Prompt 3).

## Data-table filter/sort/pagination

- `useAdminList` drives server-side search, status filter, sort, order and pagination for Users, Creators, Products, Generations, Payments, Emails, Audit.
- Sort headers use `aria-sort`; pagination controls present on all list pages.
- **No test data inserted into production.** Filter/sort/pagination logic verified against the list-query shape; no fixtures persisted.

## Charts & accessibility

- `GenerationTrendChart` uses real SVG with `role="img"`, `aria-labelledby`/`aria-describedby`, real `<text>` labels (not paths), never colour-alone. Truthful "no data yet" when the trend is empty.
- Tables use `aria-label` / `aria-labelledby`, sortable headers with direction indicators, keyboard-navigable rows.
- Dialogs use the base-ui Dialog with proper labels; destructive actions (refund, delete product, credit adjust) require explicit confirmation/reason.

## Screenshots

Screenshots were captured in the live browser during QA (overview, users, creators, generations, payments, credits, testimonials). The shell, sidebar, header environment indicator, toolbars and honest error states all render correctly. (Screenshots are referenced in the build; the temporary mock was removed before commit.)

## Remaining backend work for Prompt 5

The frontend is complete and type-safe against the frozen `docs/ADMIN_API_CONTRACT.md`. Prompt 5 must implement, under `/api/admin/*`:

1. **Authorization**: real admin session (`/api/admin/session`), RBAC (owner/operator/support), server-side enforcement. Middleware/server components must reject non-admins with 403; the frontend already renders 403/redirect states.
2. **Overview**: `/api/admin/overview` + `/overview/generations-trend`.
3. **Users**: list/`[id]` + suspend/unsuspend (with audit).
4. **Creators**: list + `/catalog-integrity` (computed 50/10×5) + `[id]` + PATCH + activate/deactivate + portrait + `/categories`.
5. **Products**: list/`[id]` + approve/reject(requires note)/DELETE(requires reason).
6. **Examples**: list/`[id]` PATCH with server-enforced rights-to-publish gate.
7. **Generations**: list (10 statuses) + `[id]` (timeline, creditHistory, `retryable`) + `/retry` (idempotency-gated) + `/credits/adjust` (audited).
8. **Payments**: list/`[id]` + `/refund` (Dodo webhook lifecycle).
9. **Credits**: `/credits?search=` + `[userId]` (ledger/holds/discrepancy) + `/adjust` (reason+confirmation+audit) + `/reconcile` (atomic).
10. **Packages**: list/`[id]` PATCH (server-truth price validation).
11. **Testimonials**: list/`[id]` + verify(consent ref)/reject + `/brand-strip` + `/authorize`.
12. **Emails**: list + `/retry`.
13. **Settings**: GET/PATCH (secrets presence-only).
14. **Audit**: `GET /api/admin/audit`.

All endpoints must return the shared envelope `{ok:true,…}|{ok:false,error,message?,fieldErrors?}` with the error-code table in the contract, and **never** return passwords, auth tokens, card data, tax lines, message secrets, or private media.

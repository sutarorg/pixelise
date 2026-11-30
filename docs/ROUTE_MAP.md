# Route map

> Update this file whenever routes change. Last updated: 30 November 2026 (Prompt 4).

## Marketing

| Route | File | Type | Purpose | Key components / data |
|---|---|---|---|---|
| `/` | `src/app/(marketing)/page.tsx` | Static | Homepage (13 sections) | Hero, BrandStrip, CreatorGallery (`#creators`), ShowcaseSection (`#examples`), FeatureCards, Audience, Workflow (`#how-it-works`), PricingSection (`#pricing`), TestimonialsSection (hidden until verified), ResponsibleAi, FaqSection (`#faq`), FinalCta |
| `/how-it-works` | `(marketing)/how-it-works/page.tsx` | Static | 5 steps in detail, output spec, honest limits, video FAQ | `workflowSteps`, `videoSpec`, `faqGroups.videos` |
| `/ai-creators` | `(marketing)/ai-creators/page.tsx` | Static + client filters | All 50 personas, search + look + category filters | `CreatorDirectory`, `allCreators` |
| `/examples` | `(marketing)/examples/page.tsx` | Static + client | 6 showcase videos with category filter and modal player; VideoObject JSON-LD | `ExamplesGrid`, `VideoModal` |
| `/pricing` | `(marketing)/pricing/page.tsx` | Static | Packs, comparison table, how credits work, credits/refunds FAQ | `PricingCards`, `creditPackages` |
| `/faq` | `(marketing)/faq/page.tsx` | Static | All FAQ groups, topic jump links; FAQPage JSON-LD | `FaqAccordion`, `faqGroups` |
| `/contact` | `(marketing)/contact/page.tsx` | Static + client form | Contact form → `POST /api/contact` (Prompt 5) | `ContactForm`, `contactSchema` |
| `/blog` | `(marketing)/blog/page.tsx` | Static | Article index | `blogPosts` |
| `/blog/[slug]` | `(marketing)/blog/[slug]/page.tsx` | SSG (3 slugs) | Comparisons: `pixelise-vs-makeugc`, `pixelise-vs-morphads`, `pixelise-vs-openart`; Article JSON-LD; OG image per post | `getPost`, `opengraph-image.tsx` |
| `/privacy` | `(marketing)/privacy/page.tsx` | Static | Draft privacy policy | `LegalPage` |
| `/terms` | `(marketing)/terms/page.tsx` | Static | Draft terms | `LegalPage` |
| `/refund-policy` | `(marketing)/refund-policy/page.tsx` | Static | Draft refund policy | `LegalPage` |
| `/ai-disclosure` | `(marketing)/ai-disclosure/page.tsx` | Static | AI use, limits, labelling guidance | `LegalPage` |

## Auth

| Route | File | Type | Purpose | Key components / data |
|---|---|---|---|---|
| `/login` | `(auth)/login/page.tsx` | Dynamic | Sign-in form; validated `?next=` | `LoginForm`, `auth/service` |
| `/signup` | `(auth)/signup/page.tsx` | Dynamic | Registration; preserves a safe `?pack=` | `SignupForm`, `creditPackages` |
| `/verify-email` | `(auth)/verify-email/page.tsx` | Dynamic | "Check your inbox", masked email, resend with cooldown | `VerifyEmailView`, `CooldownButton` |
| `/forgot-password` | `(auth)/forgot-password/page.tsx` | Static | Privacy-preserving reset request | `ForgotPasswordForm` |
| `/reset-password` | `(auth)/reset-password/page.tsx` | Dynamic | Recovery check + new password; expired state | `ResetPasswordForm` |
| `/auth/callback` | `src/app/auth/callback/page.tsx` | Dynamic | PKCE hand-off (server exchange is Prompt 5) | `CallbackView` |
| `/auth/confirm` | `src/app/auth/confirm/route.ts` | Route handler | Email-link hand-off (Prompt 5 replaces the body) | `GET` → redirect |

## Studio (customer app — Prompt 3)

| Route | File | Type | Purpose | Key components / data |
|---|---|---|---|---|
| `/dashboard` | `(studio)/dashboard/page.tsx` | Dynamic | Customer dashboard after sign-in | Studio shell, credits summary |
| `/studio` | `(studio)/studio/page.tsx` | Dynamic | Create entry point | Wizard entry |
| `/create/[step]` | `(studio)/create/[step]/page.tsx` | Dynamic | 8-step create wizard | `CreateWizard`, `wizard-storage` |
| `/create/result/[id]` | `(studio)/create/result/[id]/page.tsx` | Dynamic | Wizard result / delivery view | Result view |
| `/projects` | `(studio)/projects/page.tsx` | Dynamic | Project list | `useStudioList` |
| `/projects/[id]` | `(studio)/projects/[id]/page.tsx` | Dynamic | Project detail | Project workspace |
| `/products` | `(studio)/products/page.tsx` | Dynamic | Product catalog | Product list |
| `/products/new` | `(studio)/products/new/page.tsx` | Dynamic | New product form | Product form |
| `/products/[id]` | `(studio)/products/[id]/page.tsx` | Dynamic | Product detail / edit | Product editor |
| `/purchases` | `(studio)/purchases/page.tsx` | Dynamic | Credit purchases | Purchases view |
| `/videos` | `(studio)/videos/page.tsx` | Dynamic | Generated videos | Video list |
| `/videos/[id]` | `(studio)/videos/[id]/page.tsx` | Dynamic | Video detail | Video player/detail |
| `/credits` | `(studio)/credits/page.tsx` | Dynamic | Credit balance & ledger | Credits view |
| `/studio/creators` | `(studio)/studio/creators/page.tsx` | Dynamic | Creator roster selection | Creator picker |
| `/help` | `(studio)/help/page.tsx` | Dynamic | In-app help | Help content |
| `/settings` | `(studio)/settings/page.tsx` | Dynamic | Studio settings | Settings |
| `/settings/profile` | `(studio)/settings/profile/page.tsx` | Dynamic | Profile settings | Profile form |
| `/settings/notifications` | `(studio)/settings/notifications/page.tsx` | Dynamic | Notification settings | Notification toggles |

## Admin (operations console — Prompt 4, frontend)

All admin routes render through `AdminGuard` (`src/components/admin/admin-guard.tsx`), which loads `/api/admin/session` (Prompt 5) and renders loading → authenticated `AdminShell` / 403 forbidden / sign-in / honest error. The shell has a deep-plum sidebar (desktop), pale header with server-provided environment indicator + admin identity + logout, and a mobile bottom-nav + Sheet drawer.

| Route | File | Type | Purpose | Key components / data |
|---|---|---|---|---|
| `/admin` | `src/app/admin/page.tsx` | Dynamic | Overview: 12 metric cards, generation trend (7/30/90d), alerts, recent activity | `MetricCard`, `GenerationTrendChart`, `adminClient.overview` |
| `/admin/users` | `src/app/admin/users/page.tsx` | Dynamic | Users list: search, status filter, sort, pagination | `useAdminList`, `AdminTable` |
| `/admin/users/[id]` | `src/app/admin/users/[id]/page.tsx` | Dynamic | User detail: profile, verified email, suspend/unsuspend, products/projects/videos/purchases/ledger | `adminClient.user`, `AdminButtonLink` |
| `/admin/creators` | `src/app/admin/creators/page.tsx` | Dynamic | Creators list: catalog-integrity bar, search, category filter | `CatalogIntegrityBar`, `CreatorPortrait` |
| `/admin/creators/[id]` | `src/app/admin/creators/[id]/page.tsx` | Dynamic | Creator editor: metadata, activate/deactivate, portrait replacement | `adminClient.updateCreator`, dialog |
| `/admin/categories` | `src/app/admin/categories/page.tsx` | Dynamic | Read-only 10 categories with DB-computed creator counts | `adminClient.categories` |
| `/admin/products` | `src/app/admin/products/page.tsx` | Dynamic | Products: moderation list + detail dialog (approve/reject/delete) | `adminClient.approveProduct`, `deleteProduct` |
| `/admin/examples` | `src/app/admin/examples/page.tsx` | Dynamic | Six public showcase assets: titles/categories/posters, display status, rights evidence, alt text | `adminClient.examples`, `updateExample` |
| `/admin/generations` | `src/app/admin/generations/page.tsx` | Dynamic | Generations list: 10-status filter, search by gen/user/provider/project | `useAdminList`, status filter |
| `/admin/generations/[id]` | `src/app/admin/generations/[id]/page.tsx` | Dynamic | Generation detail: timeline, provider/retry (gated by `retryable`), storage, credit history, error, prompt/script | `adminClient.generation`, credit-adjust dialog |
| `/admin/payments` | `src/app/admin/payments/page.tsx` | Dynamic | Payments list + detail: Dodo IDs, webhook, fulfilment, refund/chargeback | `adminClient.payment`, `refundPayment` |
| `/admin/credits` | `src/app/admin/credits/page.tsx` | Dynamic | Credits: wallet search, immutable ledger, holds, audited adjustment, reconciliation | `adminClient.wallet`, `adjustCredits`, `reconcileCredits` |
| `/admin/packages` | `src/app/admin/packages/page.tsx` | Dynamic | Four fixed one-time packages: Dodo mapping, active status, edit warning | `adminClient.packages`, `updatePackage` |
| `/admin/testimonials` | `src/app/admin/testimonials/page.tsx` | Dynamic | Testimonial approval (verify/reject) + brand-strip authorization | `adminClient.verifyTestimonial`, `authorizeBrandStrip` |
| `/admin/emails` | `src/app/admin/emails/page.tsx` | Dynamic | Email outbox: queued/sent/failed, template, masked recipient, retry | `adminClient.emails`, `retryEmail` |
| `/admin/settings` | `src/app/admin/settings/page.tsx` | Dynamic | Settings: operational toggles, public-content flags, support info, secrets presence-only | `adminClient.settings`, `updateSettings` |
| `/admin/audit` | `src/app/admin/audit/page.tsx` | Dynamic | Audit log: searchable, paginated trail of every action | `adminClient.audit` |

## Shared / system

| Route | File | Type | Purpose | Key components / data |
|---|---|---|---|---|
| 404 | `src/app/not-found.tsx` | Static | Branded not-found with header/footer, `noindex` | — |
| `/sitemap.xml` | `src/app/sitemap.ts` | Static | 12 pages + 3 posts | `blogPosts` |
| `/robots.txt` | `src/app/robots.ts` | Static | Allows all in production; disallows `/api/ /app/ /admin/ /auth/ /login /signup /verify-email /forgot-password /reset-password`; blocks everything on non-production | — |
| `/opengraph-image` | `src/app/opengraph-image.tsx` | Static PNG | Default OG card | `renderOg` |
| `/icon.svg` | `src/app/icon.svg` | Static | Favicon | — |

## Linked but not yet built (by design)
| Route | Built in | Current behaviour |
|---|---|---|
| `POST /api/auth/signup` `/login` `/resend-verification` `/forgot-password` `/reset-password` `/logout`, `GET /api/auth/session` | Prompt 5 | 404 → the auth forms show a truthful "not connected" error |
| `POST /api/contact` | Prompt 5 | 404 → form shows "Your message was not sent…" |
| All `/api/admin/*` routes | Prompt 5 | 404 → `AdminGuard` shows a truthful "not connected" error; the shell renders only when a real admin session is confirmed |
| `proxy.ts` (Supabase session refresh) | Prompt 5 | Not created yet; `middleware.ts` is deprecated in Next 16 |

## In-page anchors on `/`
`#creators`, `#examples`, `#how-it-works`, `#pricing`, `#faq` (header highlights the active one via IntersectionObserver).

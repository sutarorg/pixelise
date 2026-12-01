# Design decisions

> Why things are the way they are. Append new decisions with the date and prompt number; mark superseded ones rather than deleting them.

## Prompt 1 — 30 November 2026

### Visual system
- **Reference:** getazuri.com was down (503) and no Azuri screenshots were supplied, so the layout follows the owner's
  concept PNG: pink play-mark logo, creator cards with an icon top-right and the name and category bottom-left,
  coverflow with round arrows, blush feature cards on magenta, plum steps 01–05, a plum featured pricing card, and an
  FAQ with the heading left and accordion right. The concept's pack toggle and star ratings were left out on purpose
  (no subscriptions, no unverified ratings).
- **Tokens** (`globals.css` `@theme`): magenta #B02A78, pink #FF25A4, plum #160A1D, ink #220D28, blush #F9EEF4,
  white, mist #D6BFD0. Sections alternate between magenta and plum.
- **Type:** Manrope (display) and Inter (body) via `next/font`. The outlined words "Isn't" and "no one." use the `.text-outline` classes.
- **"90% density"** comes from a tighter type scale, spacing and a 75rem (1200px) container. There is **no**
  `zoom`/`transform` hack.
- **`--layout-max` lives in `:root`, outside `@theme`.** In Tailwind v4, any `--container-*` variable inside `@theme`
  creates sizing utilities. The earlier `--container-px` silently turned `w-px` into 75rem and caused a 1225px mobile
  overflow. Keep custom layout variables outside the reserved namespaces.
- **Non-breaking hyphens** (U+2011) in "ready‑to‑post" stop the heading wrapping as "ready-to-/post". In JSX attributes
  use `{"…\u2011…"}`, because string attributes don't process escapes.

### Honesty constraints turned into UI
- **Brand strip:** plain-text wordmarks in generic fonts (no traced logos), the neutral eyebrow "Brands shaping
  India's consumer landscape", and a no-affiliation disclaimer. Switching on `relationshipAuthorized` requires written proof.
  Below `xl` the strip wraps onto centred rows instead of scrolling sideways, after a 910px overflow at 768.
- **Testimonials:** the section returns `null` until a quote is verified and has a consent reference. There are no
  placeholders, "demo" labels or invented reviewers.
- **Creators (pending portraits):**
  - The homepage gallery hides the 7×2 grid while no portraits are published, and the feature card shows category chips
    until at least 3 portraits exist.
  - `/ai-creators` lists all 50 personas. Cards without a portrait say "Portrait pending" instead of using a stock or
    placeholder face.
  - Tested languages are shown only after verification.
- **Showcase:** the six owner-supplied clips are labelled as examples, not Pixelise output. The footnote covers
  varying lengths, the 15 s Pixelise output and no brand endorsement.
- **Workflow step 04:** says a credit is used only when a video is delivered successfully.
- **Contact form:**
  - Success shows only on `{ ok: true }`. A 404 (the API isn't built yet) shows "Your message was not sent… Nothing
    was delivered".
  - It has a honeypot (`website`) and an explicit consent checkbox.
  - The native `<select>` uses `appearance-none` and a ChevronDown icon for consistent styling and accessibility.
- **Pricing:**
  - The featured badge reads "Recommended start" rather than "Most popular", because there's no popularity data.
  - The per-video price is rounded to the nearest rupee and shown before tax.
  - GST copy comes from `taxDisclosure`, and there are no expiry claims.
  - Buy buttons go to `/signup?pack=<id>`.
- **Responsible-AI panel:** Original creator assets, Transparent synthetic media, Clear usage terms and Privacy-first
  handling. It links to /ai-disclosure, /privacy and /terms.
- **No dark patterns:** no countdowns, scarcity or pre-ticked consent.

### Media and motion
- The carousel auto-advances with a visible pause button. It pauses on hover, focus or a hidden tab, respects
  `prefers-reduced-motion`, and supports keyboard (←/→) and swipe/drag. Cards render optimised posters only. A muted
  video loads only for a hover preview on fine-pointer devices or when the modal opens, so no video bytes load on first paint.
- The modal player starts **muted**, with controls. Audio never autoplays.
- The header uses scroll-spy on the homepage only. It clears the highlight when the centre band is over a section
  without a nav item (it used to stay on "Pricing" over the responsible-AI panel).

### SEO and structured data
- `pageMetadata()` (`src/lib/metadata.ts`) gives every page a canonical, OG and Twitter tags. The title template is "%s · Pixelise".
- JSON-LD:
  - Organization and WebSite in the marketing layout.
  - BreadcrumbList via `PageHero` on interior pages.
  - **FAQPage only on `/faq`**, to avoid duplicating it on the homepage.
  - VideoObject on `/examples`.
  - Article (no `image`) on posts.
  - No Product/Offer or AggregateRating markup, because there are no reviews.
- **robots.ts:** production allows crawling except `/api/ /app/ /admin/ /login /signup`, and any other environment
  disallows everything. Locally, `next start` counts as production, and `siteConfig.url` falls back to
  `http://localhost:3000`. On Vercel set **`NEXT_PUBLIC_SITE_URL=https://<final-domain>`**; otherwise
  `VERCEL_PROJECT_PRODUCTION_URL` is used.
- OG images are rendered with `next/og` for the homepage and each article.

### Blog
- Each article opens with a Disclosure callout (written by Pixelise), and every factual competitor claim has a dated,
  numbered source. Third-party claims are labelled as such.
- Pixelise prices come from config via `PixelisePackTable`, so they can't drift.
- Competitor credits are **not** converted into per-video costs where the conversion is ambiguous. MorphAds is the
  exception, because it publishes per-pack video counts: Pixelise ₹250/₹200/₹167/₹156 per video vs MorphAds ₹250/₹214/₹200.
- There are no claims about competitor output quality, and "where X wins" sections keep the comparison balanced.

### Next.js 16 specifics
- `cacheComponents` is on. The footer year is a `'use cache'` component with `cacheLife("days")`.
- **Unknown blog slugs:** `dynamicParams = false` isn't allowed with `cacheComponents`, so the page calls `notFound()`.
  Under `next start`, the first request for an unknown slug returns **HTTP 200** with the not-found UI (streamed), and
  later requests return 404. The page is `noindex` and absent from the sitemap. Accepted for Prompt 1; re-test on Vercel.

## Prompt 2 — 30 November 2026 (authentication frontend)

### Layout and visuals
- **A dedicated `(auth)` route group** with its own calm two-column shell, so the auth pages never inherit the
  marketing header/footer. Desktop: a cinematic Pixelise brand panel on the left (the hero mosaic, or a 2×3 grid
  of the real ad posters on the sub-pages) and a white auth card on the right. Mobile: a compact brand header,
  then the **form first** — the brand panel is `hidden lg:block` so the mobile keyboard never has to scroll past it.
- **Card width 440 px** (`max-w-[440px]`), inside the 400–460 px range. A restrained plum gradient scrim over the
  brand panel; **no mosaic repeat**. Only real Prompt 1 assets are used — no fake screenshots or testimonials.
- Reuses the plum/magenta palette, Manrope display + Inter body, the same input/button/focus styles as the contact
  form, so the brand does not change.

### Authentication model
- **PKCE via the official `@supabase/ssr`**, cookie sessions only. **No localStorage.** The browser calls Supabase
  Auth directly; the server reads the session with `getClaims()`, never `getSession()`.
- **`proxy.ts`, not `middleware.ts`** (Next 16 renamed it). The proxy refreshes the token with **no `code` in
  between** to avoid reuse detection, and applies the cache headers `setAll` returns.
- **Email links go to a server `/auth/confirm` route** (`token_hash` + `verifyOtp`); the PKCE code exchange goes to
  `/auth/callback`. A page cannot safely consume a `token_hash` because the PKCE verifier only exists in the
  originating browser and scanners can eat tokens.
- **"Keep me signed in" is omitted.** Supabase already persists the session in the httpOnly cookie; a checkbox that
  does nothing would be a dark pattern. The login page states the behaviour in words instead.

### Redirect safety
- One `resolveRedirect` implementation in `src/lib/auth/redirects.ts` is shared by the client and the server routes,
  so they can never disagree. It accepts only absolute internal paths: rejects `//`, backslashes, control
  characters, any scheme/host, encoded slashes, leading `/..`, and the auth pages themselves (no loop). Anything
  unsafe falls back to `/dashboard`.

### Passwords (NIST SP 800-63B-4, not the old complexity rules)
- **15-character minimum** (the password is the only sign-in factor), **128 max**, **no composition rules**, no
  periodic expiry, no hints. Spaces and Unicode accepted; length counts **code points**, not UTF-16 units.
- **Paste is never blocked.** Sign-in checks the password for presence only, so accounts made under other rules
  still work. The strength indicator is length-based and never claims "strong" from length alone.

### Error handling and honesty
- **Branch on `error.code`, never `message`.** Unknown email and wrong password show the **identical** sign-in
  message — no enumeration. `resetPasswordForEmail` and `resend-verification` never reveal whether an account exists.
- **No fake success.** Every `/api/auth/*` call hits a real route that does not exist yet and reports a truthful
  "not connected" error. The `/auth/confirm` route redirects to a recovery action instead of pretending a link was
  verified. Prompt 5 replaces these with the real implementations.
- **Toasts are supplemental only.** Every error, validation message and confirmation is also inline in the page.
- **Passwords, tokens and `captchaToken` are never logged** or sent to analytics.

### Accessibility
- Real labels, `aria-describedby` errors in `role="alert"` containers, `aria-invalid`, a keyboard-accessible
  reveal button with a state-dependent name, Enter-to-submit, focus moved to the first error on a failed submit,
  correct `type`/`autocomplete`, and `enterKeyHint` on the last field. Typing is never blocked during a request.

### Bot prevention (deferred to Prompt 5)
- Cloudflare **Turnstile** via Supabase Attack Protection — already in the stack, no new paid vendor. The frontend
  sends `captchaToken` on every protected call; with no site key nothing renders and no token is sent, so the pages
  keep working until the dashboard switch is turned on (set the key first, then enable CAPTCHA).

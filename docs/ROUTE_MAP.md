# Route map

> Update this file whenever routes change. Last updated: 30 November 2026 (Prompt 1).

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
| 404 | `src/app/not-found.tsx` | Static | Branded not-found with header/footer, `noindex` | — |
| `/sitemap.xml` | `src/app/sitemap.ts` | Static | 12 pages + 3 posts | `blogPosts` |
| `/robots.txt` | `src/app/robots.ts` | Static | Allows all in production; disallows `/api/ /app/ /admin/ /login /signup`; blocks everything on non-production | — |
| `/opengraph-image` | `src/app/opengraph-image.tsx` | Static PNG | Default OG card | `renderOg` |
| `/icon.svg` | `src/app/icon.svg` | Static | Favicon | — |

## Linked but not yet built (by design)
| Route | Built in | Current behaviour |
|---|---|---|
| `/signup` (+ `?pack=mini|creator|growth|agency`) | Prompt 2 (pack preselect consumed in Prompt 4) | 404 |
| `/login` | Prompt 2 | 404 |
| `POST /api/contact` | Prompt 5 | 404 → form shows "Your message was not sent…" |

## In-page anchors on `/`
`#creators`, `#examples`, `#how-it-works`, `#pricing`, `#faq` (header highlights the active one via IntersectionObserver).

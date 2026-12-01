# QA report — Prompt 1 (marketing website)

> Run on 30 November 2026 against a production build (`next build` + `next start`), Next.js 16.4.6, Node 20.20.2.
> Later prompts should add their own section below rather than editing this one.

## 1. Automated checks
| Check | Command | Result |
|---|---|---|
| Typecheck | `npm run typecheck` | ✅ 0 errors |
| Lint | `npm run lint` | ✅ 0 problems |
| Production build | `rm -rf .next && npm run build` | ✅ 25 pages generated (all static/SSG; `/blog/[slug]` fallback is PPR) |
| Data integrity tests | `npm test` | ✅ 10/10 (roster 50, ID order, 5/category, adults ≥21, unique names, manifest ↔ files, pack prices, testimonials unpublished, brand strip unclaimed, no banned vendors) |
| HTTP smoke tests | `BASE_URL=http://localhost:3000 npm test` | ✅ 20/20 (15 routes 200 with one h1, canonical and no lorem/"coming soon"/TODO; pricing ₹499/₹999/₹1,999/₹4,999; FAQPage only on /faq; 404 for unknown route; sitemap complete; `/api/contact` not live) |
| Avatar manifest | `node scripts/avatars.mjs check` | ✅ consistent (see AVATAR_GENERATION_MANIFEST for counts) |

## 2. Viewport matrix (real Chromium)
A temporary, same-origin harness loaded every route in an iframe of each width. After hydration it checked document
width vs viewport (horizontal overflow), h1 count, broken non-lazy images, images without `alt`, and captured
`console.error`, `window.onerror` and unhandled rejections (which include React hydration errors). The harness was
deleted before committing.

| Width | Routes (16 incl. 404) | Overflow | h1 = 1 | Broken img | Missing alt | Console / hydration errors |
|---|---|---|---|---|---|---|
| 390 (mobile) | all | none | ✅ | 0 | 0 | 0 |
| 768 (tablet) | all | none (after fix F3) | ✅ | 0 | 0 | 0 |
| 1024 | all | none | ✅ | 0 | 0 | 0 |
| 1280 | all | none | ✅ | 0 | 0 | 0 |
| 1440 | all | none | ✅ | 0 | 0 | 0 |

**90% zoom:** the browser tool has no zoom control. At 90% zoom a 1280px window lays out at about 1422 CSS px and a 390px
phone at about 433 CSS px. Both fall inside the tested 390–1440 range, with no overflow and no layout breakpoints in
between that weren't covered. The "90% density" look comes from spacing, not CSS zoom.

## 3. Interaction checks (real clicks and keys)
| Area | Steps | Result |
|---|---|---|
| Header | Scroll → sticky blur. Anchor links on `/` | ✅ Scroll-spy highlights the active section and clears over sections without a nav item (fix F4) |
| Mobile drawer (390) | Open menu → focus moves into the dialog and the background is inert → tap "Pricing" | ✅ Drawer closes and navigates; focus returns to the "Open menu" button |
| Hero | "Watch Examples" | ✅ Scrolls to `#examples` |
| Showcase carousel | Prev/next, dots, pause, ←/→, drag, click the active card | ✅ Rotates and pauses; the modal opens muted; Escape closes it |
| Creators (home) | Before batch 1: 0 portraits | ✅ Grid hidden, honest count line, "View all 50 Creators" → /ai-creators |
| Creators (home) | After batch 1: 9 portraits | ✅ 5-column grid (switches to 7×2 at 14), "9 of 50 creator portraits published" note; click a card → modal with portrait, AI-generated label + ID, appearance/styling/setting, "language testing in progress", "Use this creator" → /signup |
| /ai-creators | Search "yoga" → 1 of 50; category "Travel & Experiences" + look "Women" → 3 of 50 | ✅ Live count announced; pending cards labelled |
| /examples | Filter chips; play "Hair serum"; Escape | ✅ Modal opens muted with controls; focus returns to the card |
| Features | Creators card | ✅ Shows category chips (fallback until ≥3 portraits) |
| Workflow | Desktop: 5 columns, connector aligned to dots; mobile: vertical | ✅ Heading wraps as "…ready‑to‑post / ad in 5 simple steps." (fix F2) |
| Pricing | Buy buttons | ✅ `/signup?pack=<id>` (route arrives in Prompt 2) |
| FAQ | Single-open accordion, keyboard | ✅ |
| Blog TOC | Click "How we researched this" | ✅ Scrolls to `#method` below the sticky header; active item highlighted |
| Blog sources | Superscript cites → `#source-n`; external links open in a new tab with `rel` | ✅ |
| /contact | Empty submit | ✅ Inline errors on every required field, focus moves to the first error |
| /contact | Valid submit (API absent) | ✅ "Your message was not sent: the contact service is not available on this site yet. Nothing was delivered…" — **never fake success** |
| /contact | Topic select | ✅ Native list opens; custom chevron renders (fix F5) |
| Legal pages | Render, draft banner, internal links | ✅ |
| 404 | `/definitely-not-a-page` | ✅ Branded "This page was shot by no one.", 404, noindex |

## 4. Defects found and fixed during QA
| # | Defect | Root cause | Fix |
|---|---|---|---|
| F1 | 390px homepage was 1225px wide | Tailwind v4: custom `--container-px` inside `@theme` redefined `w-px` as 75rem, so the workflow connector became 1200px wide | Renamed it `--layout-max` and moved it to `:root`, outside `@theme`; clean rebuild (`rm -rf .next`) |
| F2 | Heading broke as "ready-to-/post" | Normal hyphens are line-break opportunities | U+2011 non-breaking hyphens via a JSX expression |
| F3 | 768px homepage overflowed to 910px | Brand-strip wordmarks in a single nowrap row | Wraps onto centred rows below `xl`; single justified row at ≥1280 |
| F4 | "Pricing" stayed active over the responsible-AI panel | The observer only ever set, never cleared | Tracks the set of visible sections; clears when none match |
| F5 | Inconsistent native select arrow | Browser default appearance | `appearance-none` + ChevronDown icon |
| F6 | Long category chip could wrap on narrow pending cards | Long category names | Smaller chip text + `whitespace-nowrap` |
| F7 | Workflow connector sat about 5px below the dot centres | Offset mismatch | `top-[0.28rem]` |
| F8 | Gallery CTA said "creators" | Copy drift from spec | "View all 50 Creators" |

## 5. Known limitations (accepted for Prompt 1)
- **Unknown blog slug status:** under `cacheComponents` the first request for `/blog/<unknown>` returns HTTP 200 with
  the not-found UI, and later requests return 404 (`dynamicParams` is unsupported). The page is noindex. Re-test on Vercel.
- **robots.txt locally:** `next start` counts as production, and the host falls back to `http://localhost:3000`.
  Set `NEXT_PUBLIC_SITE_URL` in Vercel before launch.
- `/signup`, `/login` and `/api/contact` return 404 until Prompts 2 and 5, so **don't deploy publicly before Prompt 2**.
- Showcase clips: licences unconfirmed, two exceed 15 s, one is 480p, one mentions a real brand (see CONTENT_AND_ASSET_MANIFEST).
- **Core Web Vitals:** not measured with field data (no deployment). Lab design choices: the static hero image is the
  LCP element (priority, AVIF/WebP, `sizes`), fonts are self-hosted with `display: swap`, there's no autoplay video on
  load, and all media have fixed aspect ratios (CLS-safe). Run Lighthouse/PageSpeed on the Vercel preview after Prompt 2.
- The creator gallery and feature card fill in as avatar batches 1–5 are generated.

## 6. Avatar batch 1 (30 November 2026)
- Generated with Arena's built-in image tool, one portrait per call: IND_CREATOR_001–009 (originals 941×1672, 9:16).
- **IND_CREATOR_010 (Noor) was not generated.** The per-turn image limit was reached on the 10th call. It is generated first on the next CONTINUE.
- `node scripts/avatars.mjs process` → 600×1067 WebP previews (32–56 KB) + 720×1280 JPEG starting frames. The 9:16 crop step works on 9:16 originals.
- `node scripts/avatars.mjs check` → consistent (9/50). `npm test` passes.
- Visual review: 9 distinct faces, all adult in appearance, no text/logos/watermarks, head and torso centred (crop-safe for 9:16 and 4:5).
- Production rebuild + browser check: the homepage grid renders the 9 portraits; the profile modal loads the portrait.

## 7. Avatar batch 2 run (CONTINUE #1, 30 November 2026)
- Generated IND_CREATOR_010 (carried over from batch 1) and IND_CREATOR_011–019: 10 portraits, one per call, which is this turn's image limit.
- Originals are 941×1672, except 015 and 017, which came back 1024×1536 (2:3). `process` centre-crops them to 9:16; faces remain centred with headroom.
- `process` → `check`: consistent, **19/50**. Batch 1 (001–010) is now complete. Batch 2 needs IND_CREATOR_020 (Farhan).
- Visual review: 10 distinct adult faces, varied regions, skin tones and settings; no text, logos or watermarks.
- Production rebuild: the homepage gallery now shows the full **7×2 grid of 14** (featured order), and the creators feature card shows portraits (threshold ≥3). `npm test` 30/30.

## 8. Avatar run (CONTINUE #2, 30 November 2026)
- Generated IND_CREATOR_020 (carried over) and IND_CREATOR_021–029: 10 portraits, one per call.
- Originals vary slightly (941×1672, 941×1670, 953×1650, and 1024×1536 for 023, 026 and 029). `process` centre-crops all of them to 9:16 with faces centred.
- `process` → `check`: consistent, **29/50**. Batch 2 (011–020) is now complete. Batch 3 needs IND_CREATOR_030 (Pallavi).
- Visual review: 10 distinct adult faces (apparent ages 26–41); includes a Sikh man in a turban and a woman in a hijab, both rendered respectfully. Props are unbranded; no text, logos or watermarks.
- Production rebuild; `/ai-creators` reports "29 of 50 portraits are published"; optimised images return 200; `npm test` 30/30.

## 9. Avatar run (CONTINUE #3, 30 November 2026)
- Generated IND_CREATOR_030 (carried over), 031–033 and 035–039: 9 portraits.
- **IND_CREATOR_034 (Harish) failed** with a transient generation error. The failed call counted toward this turn's 10-image limit, so the retry was refused. It carries over to the next CONTINUE.
- Originals: 941×1672, 1003×1568, and 1024×1536 for 030, 035, 036 and 038. All were centre-cropped to 9:16.
- `process` → `check`: consistent, **38/50**. Batch 3 (021–030) is complete; batch 4 is missing 034 and 040.
- Visual review: 9 distinct adults (apparent ages 22–45). The Parenting & Family scenes contain **no children**: toys and a crib appear only as background props. Book spines and the whiteboard show no readable text; no logos or watermarks.
- Production rebuild; `/ai-creators` reports "38 of 50 portraits are published"; `npm test` 30/30.

## 10. Avatar run (CONTINUE #4, 30 November 2026)
- Generated IND_CREATOR_034 (retry of the previous failure) and IND_CREATOR_040–048: 10 portraits, all successful.
- Originals: 941×1672, and 1024×1536 / 1023×1537 for 044, 045 and 048. All were centre-cropped to 9:16.
- `process` → `check`: consistent, **48/50**. Batch 4 (031–040) is complete. Batch 5 still needs IND_CREATOR_049 (Bhavna) and 050 (Tenzin).
- Visual review: 10 distinct adults (apparent ages 26–42) across Education, Travel and Shopping settings. Parcels are plain and unbranded; no signage, text, logos or watermarks.
- Production rebuild; `/ai-creators` reports "48 of 50 portraits are published"; `npm test` 30/30.

## 11. Roster complete (CONTINUE #5, 30 November 2026)
- Generated IND_CREATOR_049 (Bhavna) and IND_CREATOR_050 (Tenzin). `process` → `check`: consistent, **50/50**.
- Full-roster contact-sheet review: 50 distinct fictional adults, 5 per category in spec order, varied regions, ages (~22–45), skin tones and settings. No children, celebrities, text, logos or watermarks.
- With the roster complete, all "pending" UI switches off automatically (the gallery count note, the `/ai-creators` count line and pending cards). Verified: zero occurrences of the pending copy on any route.
- **Final viewport matrix** (temporary same-origin harness, deleted afterwards). Each page was scrolled top to bottom so lazy images loaded. 16 routes × 390/768/1024/1440 = **64 page loads, 0 issues**: no overflow, exactly one h1, 0 broken images (homepage 33 images, `/ai-creators` 50), 0 images without alt, 0 console/hydration errors.
- Production rebuild clean; `npm test` 30/30.

## 12. Avatar images removed (owner request, 30 November 2026)
- The workspace exceeded its storage cap because of the avatar files: about 163 MB of originals plus 14 MB of previews and starting frames.
- On the owner's instruction, all 50 originals, WebP previews and JPEG starting frames were **deleted**, the review contact sheets were deleted, and the committed images were **purged from git history**. There's no remote, so local history was rewritten.
- `node scripts/avatars.mjs sync` → 0/50, all `pending`. The site automatically returns to the honest pending state: the homepage grid is hidden with a "0 of 50" note, the feature card shows category chips, and `/ai-creators` shows "Portrait pending" cards.
- Regeneration is planned after Prompt 4 using `docs/AVATAR_GENERATION_PROMPT.md`. Personas, IDs and the pipeline are unchanged.
- Sections 6–11 above record the original generation runs for reference.

## 13. Avatar regeneration complete (1 December 2026)
- Regenerated all 50 creator portraits (`IND_CREATOR_001`–`050`) with Arena's built-in image tool (`768×1376` originals, one portrait per call, max 10 per turn) following `docs/AVATAR_GENERATION_PROMPT.md`.
- Visual QA rejected and regenerated 5 portraits during batching to enforce strict compliance:
  - `IND_CREATOR_029` and `IND_CREATOR_030` (prop/container text labels in initial batch 3).
  - `IND_CREATOR_033` (printed `"PARENTHOOD PLANNER"` cover text in initial batch 4).
  - `IND_CREATOR_040` (two out-of-focus background people behind the glass partition in initial batch 5).
  - `IND_CREATOR_049` (illegible cursive scribbles in a held notebook on the first attempt).
- Full 50-portrait contact-sheet review: 50 distinct fictional adults (apparent ages ~22–45), 5 per category in spec order, head-to-mid-torso centred with generous headroom, zero children anywhere, zero text/letters/signage/logos/watermarks, strictly one person per image.
- `node scripts/avatars.mjs process` → 50 WebP previews (`600×1067`, 3.3 MB total in `public/media/avatars/`) + 50 JPEG starting frames (`720×1280`, 12 MB total in `assets/avatars/start/`). Processed originals (`assets/avatars/originals/*.png`) were removed after processing per storage instructions.
- `node scripts/avatars.mjs check` → `avatar manifest consistent` (**50/50 generated**).
- Automated checks: `npm test` → 42 passed, 0 failed, 31 skipped (`BASE_URL` smoke tests); `npm run lint` → 0 errors (1 pre-existing warning in `src/app/admin/examples/page.tsx`); `npx next typegen && npm run typecheck` → 0 errors.
- Note: `npm run build` (`next build`) was blocked inside this sandbox because `fonts.googleapis.com` (`next/font/google`) is outside the sandbox's outbound allowlist; verify full production build and `BASE_URL` smoke tests in CI / Vercel deployment.


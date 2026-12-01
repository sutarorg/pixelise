# Content and asset manifest

> Every media asset and externally sourced content item in the repo, with provenance and status.
> Update (append) in later prompts. Last updated: 1 December 2026 (50/50 avatars regenerated).

## 1. Owner-supplied Google Drive files
Downloaded on 30 Nov 2026 through the connected Google Drive with the owner's own permissions. Nothing was bypassed
and nothing was faked. All seven were accessible.

| # | Drive ID | Source filename | Repo path | Spec | Bytes | sha256 (first 16) |
|---|---|---|---|---|---|---|
| ref | 1CgljaeexPdu9zluWD1qa7rbVbTlDARGq | pixelise-concept.png | `docs/reference/pixelise-concept-reference.png` | PNG 794×1979 | 1,926,728 | — |
| 1 | 1S5p2w9UcREpJjJMZ8Zx62RYGzSbzk07A | hair-care-ad.mp4 | `public/media/ads/hair-care.mp4` | H.264/AAC 540×960 24 fps, 14.63 s | 1,443,731 | 06edeada5843929e |
| 2 | 1MpQPibbHPvYjqKaHNxVWGZjCOkqcrGBv | everyday-tote.mp4 | `public/media/ads/everyday-tote.mp4` | 540×960, 15.07 s | 1,470,641 | cb81fd619dda00d4 |
| 3 | 16iugqb3fHOMbaDSBVxldcAuXkrYsiPDv | hair-serum.mp4 | `public/media/ads/hair-serum.mp4` | 540×960, 30.08 s | 2,443,406 | ffd29d7b12201f51 |
| 4 | 1yWqewIe96ctOYsv_eNp0IWnQKP3wtuNj | everyday-sneakers.mp4 | `public/media/ads/everyday-sneakers.mp4` | 540×960, 8.0 s | 617,535 | 8e3559e0ed336db9 |
| 5 | 1djjbXl5LQ-utmTmD01LxAvPAwQWt1YkN | energy-drink.mp4 | `public/media/ads/energy-drink.mp4` | 540×960, 8.0 s | 621,833 | d35c39e8c70a5b0e |
| 6 | 1ddJJE5PODuY1Imt1XRpqT-Ptw2mAnyp7 | vYFMSs2Skrg.mp4 | `public/media/ads/sneaker-walkthrough.mp4` | 480×854 30 fps, 41.15 s | 3,325,010 | 2bec5b9278ad9728 |

Notes: the URL for video 4 contained a stray backslash, which was ignored. The videos were only remuxed with
`+faststart` so they can be streamed progressively; they were not re-encoded, and the hashes above are of the remuxed
files. Posters are WebP frames taken at 1.5 s, 2 s, 3 s, 4 s, 2 s and 12 s
(`public/media/ads/<name>-poster.webp`, 22–48 KB).

### Showcase video caveats (owner action required)
| Video | Content | Flags |
|---|---|---|
| hair-care | Indian woman, beauty close-up, caption "Some shine speaks for itself." | Licence unconfirmed |
| everyday-tote | Woman with a quilted tote | Licence unconfirmed; creator may not read as Indian |
| hair-serum | Indian woman with a serum dropper | Licence unconfirmed; **30 s**, longer than Pixelise's 15 s output |
| everyday-sneakers | Indian man, "ALTIKA" sneakers | Licence unconfirmed |
| energy-drink | Indian woman, "VYBE" can | Licence unconfirmed |
| sneaker-walkthrough | Indian man, sneakers, caption mentions **"BoldFit"** (a real brand) | Licence unconfirmed; **41 s, 480p**; real-brand mention, so confirm rights or replace |

The site presents all six as **example UGC-style ads supplied for illustration**, never as Pixelise outputs. The
footnote states that lengths vary, that Pixelise generates 15 s clips, and that brand names imply no endorsement.
Before launch, confirm the licence for each clip and replace any clip whose rights can't be confirmed. Replace them
with real Pixelise outputs after Prompt 3.

## 2. Generated imagery
| Asset | Path | Provenance | Notes |
|---|---|---|---|
| Hero mosaic | `public/media/hero/hero-mosaic.webp` (109,334 B); original `docs/reference/hero-mosaic-original.png` | Arena built-in image generation, 30 Nov 2026 (image session 1, image 1) | 3×3 grid of 8 fictional AI creators around a dark empty centre; no text, no real people. Alt text describes it as AI-generated |
| Avatars IND_CREATOR_001–050 | `public/media/avatars/<ID>.webp` (600×1067), starting frames `assets/avatars/start/<ID>.jpg` (720×1280); originals git-ignored | **50/50 generated and verified (1 Dec 2026).** Regenerated with Arena's image tool (`768×1376` originals, deleted after processing per storage note); WebP previews 3.3 MB total, JPEG starting frames 12 MB total | Status per ID in `docs/AVATAR_GENERATION_MANIFEST.md` and `public/media/avatars/manifest.json` |
| OG images | `/opengraph-image`, `/blog/<slug>/opengraph-image` | Rendered at build time with `next/og` from text and brand colours | No photos |
| Favicon | `src/app/icon.svg` | Hand-written SVG (pink play mark) | — |

## 3. Text content
| Item | Location | Status |
|---|---|---|
| Brand-strip wordmarks (mamaearth, boAt, plum, The Derma Co., BEARDO, WOW Skin Science, THE MAN COMPANY) | `src/content/brands.ts` | Plain text in generic fonts, no logos. `relationshipAuthorized: false`, so the eyebrow reads "Brands shaping India's consumer landscape" and a no-affiliation disclaimer is shown. Set to true only with written proof |
| Testimonials (5 quotes supplied by the owner) | `src/content/testimonials.ts` | **Unpublished** (`status: "unverified"`). The section renders nothing until a quote is verified and has a consent reference. No invented names, titles, photos or stars |
| Creator personas (50) | `src/content/creators.json` | Fictional, AI-generated, adults 21+. `testedLanguages: []` until verified |
| FAQ | `src/content/faq.ts` | Written for Pixelise; makes no unbuilt-feature claims |
| Blog comparisons (3) | `src/content/blog/*.tsx` | Researched 30 Nov 2026, with numbered sources (see RESEARCH_LOG). Competitor prices change, so re-verify before republishing |
| Legal pages (4) | `src/app/(marketing)/{privacy,terms,refund-policy,ai-disclosure}` | **Drafts for legal review**; a banner on each page says so |

## 4. Fonts
Manrope (display) and Inter (body) through `next/font/google`, self-hosted at build time. No runtime requests to Google.

## 5. Not used / blocked
- getazuri.com returned 503 on 30 Nov 2026, so the design follows the owner's concept PNG instead (see DESIGN_DECISIONS).
- No third-party logos, stock photos or celebrity likenesses are used anywhere.

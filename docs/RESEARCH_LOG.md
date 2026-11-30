# Research log

> Dated log of external research that shaped product copy, pricing or comparisons. Append new entries; never delete.
> Prices change often, so re-verify anything older than 30 days before reusing it in copy.

## 30 November 2026 — Prompt 1

### Framework
| Source | Finding | Used for |
|---|---|---|
| nextjs.org/blog + npm | Latest stable Next.js **16.4.6** (9 Nov 2026); 16.x is Active LTS; Node ≥ 20.9 | Pinned version |
| `node_modules/next/dist/docs` (bundled) | Turbopack default. `params`/`searchParams` are async. Global `PageProps`/`LayoutProps` helpers. With `cacheComponents`, `new Date()` needs `'use cache'` or `connection()`, `dynamicParams` is unsupported, and `generateStaticParams` must return ≥1 entry. `middleware` → `proxy` | Footer year cache, blog slug handling, future auth proxy |

### xAI (docs.x.ai/developers/model-capabilities/video/overview)
| Finding | Used for |
|---|---|
| `grok-imagine-video-1.5-lite` (released 6 Oct 2026): text-to-video and image-to-video with native audio, 1–15 s, 480p/720p (1080p upscale), 9:16 supported. **No reference images, no first/last-frame control** | Output spec (15 s / 720p / 9:16 / audio). A single starting frame per creator. Copy avoids identity and lip-sync guarantees |
| Price $0.02 / $0.03 / $0.14 per second (480p / 720p / 1080p), so 15 s at 720p ≈ **$0.45** | Margin check for packs (₹156–₹250 per video) |
| `grok-imagine-video-1.5`: $0.08/$0.14/$0.25 per s, up to 14 reference images | Possible future "consistency" tier; not offered |
| API: `POST /v1/videos/generations` → poll `GET /v1/videos/{request_id}` (status `done`/`failed`/`expired`); `video.url` is temporary | Async job → poll → copy to R2 design (Prompt 3) |
| `grok-4.7` text model available; `grok-imagine-image-2.0` $0.04/image | Script drafting (Prompt 3) |

### Dodo Payments
Merchant of record; calculates and collects GST; supports one-time payments; UPI is live for Indian merchants. Used
for: "GST shown at checkout" copy and the one-time-pack model (Prompt 4).

### Competitors (all fetched 30 Nov 2026; promos noted)
**MakeUGC — makeugc.ai/pricing** (Black Friday / Cyber Monday promo live)
- Starter $59/mo ($29.50 promo, yearly): 500 credits, 480p/720p, no API, 300+ actors
- Growth $79 ($39.50): 1,000 credits, HD/2K/4K, 1 custom avatar, 500+ actors
- Pro $149 ($74.50): 2,000 credits, unlimited parallel, API/MCP, 3 custom avatars, 1,000+ actors
- Enterprise custom; "$1 to start"; 50+ languages; AdFlow, Product in Hand, Motion Control, Batch Mode
- Models listed: Gemini Omni Flash, Grok Imagine 1.5, Seedance, Veo 3.1, Kling 4.0, MiniMax, WAN
- Third-party API pages showed conflicting plans; the live page was preferred.

**MorphAds — morphads.in**
- Beta, "200+ beta users"; ₹20/s (720p), ₹40/s (1080p), prepaid
- Packs: Single Shot ₹500 (2), Starter ₹1,500 (7), Growth ₹5,000 (25), Agency custom; USD $11.99 / $34.99 / $114.99
- 9 Indian languages; 9:16, 4:5, 16:9; 4K images ₹20 each; ASCI disclosure overlay; white-label and API on roadmap

**OpenArt — openart.ai/pricing** (Cyber Monday promo live)
- Monthly: Starter $14 (4,000 credits ≈ 50 videos), Plus $34 (12,000 ≈ 150, commercial use), Pro $56 (24,000 ≈ 300), Wonder $240 (106,000 ≈ 1,300)
- Annual regular $13/$27/$44/$175; promo $11/$24/$36/$144
- 100+ models; "Director" mode includes UGC ads
- Third-party (labelled as such in the article):
  - reloop.so/blog/article/openart-ai-review/ (24 Sep 2026): 40 trial credits for 7 days; Starter has no commercial use; auto-renew; no prorated refunds
  - sloptv.co/reviews/openart-ai-review (updated 7 Oct 2026): one-time 40 credits expiring after 7 days
  - theexpertranking.com/tools/openart/ (25 Sep 2026): no public API; Director launched 23 Jun 2026, chat-directed films up to 5 min

### Design reference
- getazuri.com: **HTTP 503** on 30 Nov 2026, and no screenshots were supplied. The design follows the owner's concept PNG
  (`docs/reference/pixelise-concept-reference.png`) plus the Azuri-style brief in the spec.

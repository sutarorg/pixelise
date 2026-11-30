# Pixelise

Indian self-serve AI UGC video-ad SaaS. This repository is built in five prompts. **Prompt 1** (this state) is the
public marketing website.

```bash
npm install
npm run dev            # http://localhost:3000
npm run typecheck && npm run lint && npm run build
npm test                               # data-integrity tests
BASE_URL=http://localhost:3000 npm test # + HTTP smoke tests against a running build
npm run avatars -- process|sync|check  # avatar pipeline (ImageMagick required for process)
```

Environment: set `NEXT_PUBLIC_SITE_URL=https://<domain>` in production for canonical URLs, sitemap and robots.

Start with `docs/PIXELISE_PROJECT_CONTEXT.md`, then `ROUTE_MAP.md`, `DESIGN_DECISIONS.md`, `FRONTEND_API_CONTRACTS.md`,
`CONTENT_AND_ASSET_MANIFEST.md`, `RESEARCH_LOG.md`, `QA_PROMPT_1.md` and `AVATAR_GENERATION_MANIFEST.md`.

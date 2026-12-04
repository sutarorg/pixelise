// HTTP smoke tests against a running build: BASE_URL=http://localhost:3000 node --test tests/
import { test } from "node:test";
import assert from "node:assert/strict";

const base = process.env.BASE_URL;
const opts = { skip: base ? false : "set BASE_URL to run smoke tests" };
const routes = [
  "/",
  "/how-it-works",
  "/creators",
  "/creators/ananya-001",
  "/examples",
  "/pricing",
  "/faq",
  "/about",
  "/contact",
  "/blog",
  "/blog/pixelise-vs-makeugc",
  "/blog/pixelise-vs-morphads",
  "/blog/pixelise-vs-openart",
  "/privacy-policy",
  "/terms",
  "/refund-policy",
  "/acceptable-use",
  "/ai-disclosure",
];

for (const r of routes) {
  test(`GET ${r} → 200 with one h1, canonical, Pixelise title, OG tags and no lorem`, opts, async () => {
    const res = await fetch(base + r);
    assert.equal(res.status, 200);
    const html = await res.text();
    assert.equal((html.match(/<h1[\s>]/g) ?? []).length, 1);
    assert.match(html, /<link rel="canonical" href="http/);
    assert.match(html, /<title>[^<]* \| Pixelise<\/title>/);
    assert.match(html, /<meta property="og:site_name" content="Pixelise"\s*\/>/);
    assert.match(html, /<meta name="twitter:card" content="summary_large_image"\s*\/>/);
    assert.doesNotMatch(html, /lorem ipsum|coming soon|TODO/i);
    assert.doesNotMatch(html, /pixelise\.in/i);
  });
}

test("legacy paths permanently redirect to canonical SEO URLs", opts, async () => {
  const resCreators = await fetch(base + "/ai-creators", { redirect: "manual" });
  assert.ok(resCreators.status === 308 || resCreators.status === 301);
  assert.match(resCreators.headers.get("location") ?? "", /\/creators$/);

  const resPrivacy = await fetch(base + "/privacy", { redirect: "manual" });
  assert.ok(resPrivacy.status === 308 || resPrivacy.status === 301);
  assert.match(resPrivacy.headers.get("location") ?? "", /\/privacy-policy$/);
});

test("favicons are publicly accessible", opts, async () => {
  for (const icon of ["/favicon.ico", "/icon-48x48.png", "/icon-96x96.png", "/icon-192x192.png", "/apple-touch-icon.png"]) {
    const res = await fetch(base + icon);
    assert.equal(res.status, 200, icon);
  }
});

test("pricing shows the four packs", opts, async () => {
  const html = await (await fetch(base + "/pricing")).text();
  for (const p of ["₹499", "₹999", "₹1,999", "₹4,999"]) assert.ok(html.includes(p), p);
});

test("FAQPage JSON-LD only on /faq", opts, async () => {
  assert.match(await (await fetch(base + "/faq")).text(), /"@type":"FAQPage"/);
  assert.doesNotMatch(await (await fetch(base + "/")).text(), /"@type":"FAQPage"/);
});

test("unknown route → 404", opts, async () => {
  assert.equal((await fetch(base + "/definitely-not-a-page")).status, 404);
});

test("sitemap lists all public pages and excludes private pages", opts, async () => {
  const xml = await (await fetch(base + "/sitemap.xml")).text();
  for (const r of routes.filter((r) => r !== "/")) assert.ok(xml.includes(`${r}</loc>`), r);
  for (const blocked of ["/login", "/signup", "/dashboard", "/admin", "/auth/", "/ai-creators<", "/privacy<"]) {
    assert.ok(!xml.includes(blocked), `sitemap must exclude ${blocked}`);
  }
});

test("private routes carry noindex via meta or X-Robots-Tag", opts, async () => {
  for (const p of ["/login", "/signup", "/verify-email", "/forgot-password", "/reset-password", "/dashboard", "/admin"]) {
    const res = await fetch(base + p, { redirect: "manual" });
    const xRobots = res.headers.get("x-robots-tag") ?? "";
    const html = res.status === 200 ? await res.text() : "";
    assert.ok(
      /noindex/i.test(xRobots) || /<meta name="robots" content="noindex/i.test(html),
      `${p} must carry noindex`,
    );
  }
});

test("auth pages render 200 with one h1, noindex and canonical", opts, async () => {
  for (const r of ["/login", "/signup", "/verify-email", "/forgot-password", "/reset-password"]) {
    const res = await fetch(base + r, { redirect: "manual" });
    assert.equal(res.status, 200, r);
    const html = await res.text();
    assert.match(html, /<meta name="robots" content="noindex/);
    assert.equal((html.match(/<h1[\s>]/g) ?? []).length, 1);
    assert.match(html, /<link rel="canonical"/);
    assert.doesNotMatch(html, /lorem ipsum|coming soon|TODO/i);
  }
});

test("signup keeps a valid pack param", opts, async () => {
  const html = await (await fetch(base + "/signup?pack=creator")).text();
  assert.match(html, /Create your account/);
});

test("signup ignores an unknown pack param", opts, async () => {
  const html = await (await fetch(base + "/signup?pack=../../evil")).text();
  assert.match(html, /Create your account/);
  assert.doesNotMatch(html, /Continue to the dashboard/);
});

test("login page states the cookie session behaviour, no remember-me checkbox", opts, async () => {
  const html = await (await fetch(base + "/login")).text();
  assert.match(html, /httpOnly cookie/i);
  assert.doesNotMatch(html, /id="[^"]*remember[^"]*"|name="remember/i);
});

test("examples VideoObject JSON-LD uses ISO 8601 uploadDate with timezone", opts, async () => {
  const html = await (await fetch(base + "/examples")).text();
  const ldMatches = [...html.matchAll(/<script[^>]*type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/gi)];
  assert.ok(ldMatches.length > 0, "expected JSON-LD script on /examples");
  const videos = ldMatches
    .flatMap((m) => {
      const parsed = JSON.parse(m[1]);
      return Array.isArray(parsed) ? parsed : [parsed];
    })
    .filter((entry) => entry && entry["@type"] === "VideoObject");
  assert.equal(videos.length, 6);
  for (const v of videos) {
    assert.match(
      v.uploadDate,
      /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d+)?(?:Z|[+-]\d{2}:\d{2})$/,
      `invalid uploadDate: ${v.uploadDate}`,
    );
    assert.ok(!Number.isNaN(Date.parse(v.uploadDate)));
  }
});

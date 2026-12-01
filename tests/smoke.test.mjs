// HTTP smoke tests against a running build: BASE_URL=http://localhost:3000 node --test tests/
import { test } from "node:test";
import assert from "node:assert/strict";

const base = process.env.BASE_URL;
const opts = { skip: base ? false : "set BASE_URL to run smoke tests" };
const routes = ["/", "/how-it-works", "/ai-creators", "/examples", "/pricing", "/faq", "/contact", "/blog",
  "/blog/pixelise-vs-makeugc", "/blog/pixelise-vs-morphads", "/blog/pixelise-vs-openart",
  "/privacy", "/terms", "/refund-policy", "/ai-disclosure"];

for (const r of routes) {
  test(`GET ${r} → 200 with one h1, canonical and no lorem`, opts, async () => {
    const res = await fetch(base + r);
    assert.equal(res.status, 200);
    const html = await res.text();
    assert.equal((html.match(/<h1[\s>]/g) ?? []).length, 1);
    assert.match(html, /<link rel="canonical"/);
    assert.doesNotMatch(html, /lorem ipsum|coming soon|TODO/i);
  });
}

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

test("sitemap lists all public pages", opts, async () => {
  const xml = await (await fetch(base + "/sitemap.xml")).text();
  for (const r of routes.filter((r) => r !== "/")) assert.ok(xml.includes(`${r}</loc>`), r);
});

test("contact API not yet live (form must show truthful error)", opts, async () => {
  const res = await fetch(base + "/api/contact", { method: "POST", body: "{}", headers: { "content-type": "application/json" } });
  assert.notEqual(res.status, 200);
});

// Auth routes (Prompt 2): all noindex, one h1, canonical, no placeholder copy.
const authRoutes = ["/login", "/signup", "/verify-email", "/forgot-password", "/reset-password", "/auth/callback"];

for (const r of authRoutes) {
  test(`GET ${r} → 200, noindex, one h1, canonical`, opts, async () => {
    const res = await fetch(base + r, { redirect: "manual" });
    assert.equal(res.status, 200);
    const html = await res.text();
    assert.match(html, /<meta name="robots" content="noindex/);
    assert.equal((html.match(/<h1[\s>]/g) ?? []).length, 1);
    assert.match(html, /<link rel="canonical"/);
    assert.doesNotMatch(html, /lorem ipsum|coming soon|TODO/i);
  });
}

test("signup keeps a valid pack param", opts, async () => {
  const html = await (await fetch(base + "/signup?pack=creator")).text();
  assert.match(html, /Create your account/);
});

test("signup ignores an unknown pack param", opts, async () => {
  const html = await (await fetch(base + "/signup?pack=../../evil")).text();
  assert.match(html, /Create your account/);
  // An unknown pack must not produce the post-verification dashboard link.
  assert.doesNotMatch(html, /Continue to the dashboard/);
});

test("auth API routes not yet live (must not report success)", opts, async () => {
  for (const r of ["/api/auth/signup", "/api/auth/login", "/api/auth/forgot-password", "/api/auth/reset-password", "/api/auth/resend-verification", "/api/auth/logout"]) {
    const res = await fetch(base + r, { method: "POST", body: "{}", headers: { "content-type": "application/json" } });
    assert.notEqual(res.status, 200, `${r} must not return 200`);
  }
});

test("/auth/confirm redirects to a recovery action, never claims success", opts, async () => {
  const res = await fetch(base + "/auth/confirm?token_hash=abc&type=email", { redirect: "manual" });
  assert.equal(res.status, 303);
  const location = res.headers.get("location") ?? "";
  assert.match(location, /\/verify-email/);
});

test("login page states the cookie session behaviour, no remember-me checkbox", opts, async () => {
  const html = await (await fetch(base + "/login")).text();
  assert.match(html, /httpOnly cookie/i);
  assert.doesNotMatch(html, /id="[^"]*remember[^"]*"|name="remember/i);
});

// Data-integrity tests (no dependencies): node --test tests/
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, existsSync } from "node:fs";

const root = new URL("..", import.meta.url);
const read = (p) => readFileSync(new URL(p, root), "utf8");
const data = JSON.parse(read("src/content/creators.json"));

const CATEGORY_ORDER = [
  "Beauty & Skincare", "Fashion & Lifestyle", "Technology & Gadgets", "Fitness & Wellness",
  "Food & Beverages", "Home & Kitchen", "Parenting & Family", "Education & Career",
  "Travel & Experiences", "General Products & Shopping",
];

test("roster has exactly 50 creators with sequential permanent IDs", () => {
  assert.equal(data.creators.length, 50);
  data.creators.forEach((c, i) => assert.equal(c.id, `IND_CREATOR_${String(i + 1).padStart(3, "0")}`));
});

test("5 creators per category, in the specified category order", () => {
  data.creators.forEach((c, i) => assert.equal(c.category, CATEGORY_ORDER[Math.floor(i / 5)], c.id));
});

test("every creator is a synthetic adult with required fields", () => {
  for (const c of data.creators) {
    assert.equal(c.synthetic, true, c.id);
    const age = Number(/(\d+)/.exec(c.ageAppearance)?.[1]);
    assert.ok(age >= 21, `${c.id} age ${c.ageAppearance}`);
    for (const k of ["displayName", "presentation", "personality", "styling", "visualDescription", "previewImage", "startingFrameImage"]) {
      assert.ok(typeof c[k] === "string" && c[k].length > 0, `${c.id}.${k}`);
    }
    assert.ok(Array.isArray(c.testedLanguages), `${c.id}.testedLanguages`);
  }
});

test("display names and slugs are unique", () => {
  const names = data.creators.map((c) => c.displayName);
  const slugs = data.creators.map((c) => c.slug);
  assert.equal(new Set(names).size, names.length);
  assert.equal(new Set(slugs).size, slugs.length);
});

test("generated status matches files on disk", () => {
  for (const c of data.creators) {
    const files = existsSync(new URL(`public${c.previewImage}`, root)) && existsSync(new URL(c.startingFrameImage, root));
    assert.equal(c.status === "generated", files, `${c.id} status=${c.status} files=${files}`);
  }
});

test("public avatar manifest agrees with creators.json", () => {
  const m = JSON.parse(read("public/media/avatars/manifest.json"));
  assert.equal(m.creators.length, 50);
  assert.equal(m.generated, data.creators.filter((c) => c.status === "generated").length);
  m.creators.forEach((mc, i) => assert.equal(mc.status, data.creators[i].status, mc.id));
});

test("credit packs are the approved one-time prices", () => {
  const src = read("src/config/packages.ts").replace(/(\d)_(?=\d)/g, "$1");
  for (const [credits, paise] of [[2, 49900], [5, 99900], [12, 199900], [32, 499900]]) {
    assert.match(src, new RegExp(`credits:\\s*${credits},[\\s\\S]{0,200}?pricePaise:\\s*${paise}|pricePaise:\\s*${paise},[\\s\\S]{0,200}?credits:\\s*${credits}`), `${credits} credits @ ${paise}`);
  }
  assert.doesNotMatch(src, /subscription:\s*true|interval:/);
});

test("testimonials are not published while unverified", () => {
  const src = read("src/content/testimonials.ts");
  assert.doesNotMatch(src, /status:\s*"verified"/);
});

test("brand strip makes no relationship claim", () => {
  assert.match(read("src/content/brands.ts"), /relationshipAuthorized:\s*false/);
});

test("no banned vendors in dependencies", () => {
  const pkg = JSON.parse(read("package.json"));
  const deps = Object.keys({ ...pkg.dependencies, ...pkg.devDependencies });
  // `aws-sdk` (v2 monolithic) is banned. The modular @aws-sdk/* packages are
  // required for Cloudflare R2, which is S3-compatible and only accessible
  // through the S3 SDK — they are not a new vendor.
  for (const banned of ["openai", "@trigger.dev/sdk", "stripe", "razorpay", "aws-sdk"]) {
    assert.ok(!deps.includes(banned), banned);
  }
});

test("showcase videos specify ISO 8601 uploadDate with timezone", () => {
  const showcaseSrc = read("src/content/showcase.ts");
  const examplesSrc = read("src/app/(marketing)/examples/page.tsx");
  const dates = [...showcaseSrc.matchAll(/uploadDate:\s*"([^"]+)"/g)].map((m) => m[1]);
  assert.equal(dates.length, 6);
  for (const d of dates) {
    assert.match(d, /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d+)?(?:Z|[+-]\d{2}:\d{2})$/, d);
    assert.ok(!Number.isNaN(Date.parse(d)), d);
  }
  assert.match(examplesSrc, /uploadDate:\s*v\.uploadDate/);
});

// Auth-library tests (no external runner): node --test tests/
//
// The auth modules are TypeScript. Node here cannot import .ts directly, so
// these tests transpile them with the project's own `typescript` package into
// a scratch directory inside node_modules (which is not part of the workspace
// snapshot) and import the result. Only the pure libraries are covered here —
// the redirect validator, the zod schemas, the password guidance and the error
// mapping. The HTTP behaviour is covered by the smoke tests.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, mkdirSync, rmSync, existsSync } from "node:fs";
import { createRequire } from "node:module";
import { dirname, join, relative } from "node:path";
import { fileURLToPath } from "node:url";

const require = createRequire(import.meta.url);
const ts = require("typescript");
const root = fileURLToPath(new URL("..", import.meta.url));
const scratch = join(root, "node_modules", ".cache", "auth-tests");

/** Transpile a .ts file to .mjs in the scratch dir and return its specifier. */
const transpiled = new Map();
function load(absPath) {
  const rel = relative(root, absPath).replace(/\.ts$/, ".mjs");
  const out = join(scratch, rel);
  if (transpiled.has(absPath)) return transpiled.get(absPath);
  const source = readFileSync(absPath, "utf8");
  const result = ts.transpileModule(source, {
    compilerOptions: {
      target: ts.ScriptTarget.ES2022,
      module: ts.ModuleKind.ESNext,
      moduleResolution: ts.ModuleResolutionKind.Bundler,
      esModuleInterop: true,
    },
    fileName: absPath,
  });
  mkdirSync(dirname(out), { recursive: true });
  const { writeFileSync } = require("node:fs");
  // Node ESM needs the file extension on relative imports; the transpiler
  // leaves them bare (`./schemas`). Rewrite them to `.mjs`.
  const code = result.outputText.replace(
    /(from\s+["']\.\/[^"']+)["']/g,
    (_m, p1) => `${p1}.mjs"`,
  );
  writeFileSync(out, code);
  const spec = new URL(`file://${out}`).href;
  transpiled.set(absPath, import(spec));
  return transpiled.get(absPath);
}

const lib = (name) => load(join(root, "src", "lib", "auth", name));

test("redirect validator keeps a plain internal path", async () => {
  const { resolveRedirect } = await lib("redirects.ts");
  assert.equal(resolveRedirect("/dashboard"), "/dashboard");
  assert.equal(resolveRedirect("/pricing?pack=creator"), "/pricing?pack=creator");
  assert.equal(resolveRedirect("/examples#work"), "/examples#work");
});

test("redirect validator rejects open-redirect attempts", async () => {
  const { resolveRedirect } = await lib("redirects.ts");
  for (const bad of [
    "//evil.example",
    "https://evil.example",
    "http://evil.example/x",
    "javascript:alert(1)",
    "data:text/html,x",
    "evil.example/x",
    "/\\evil.example",
    "/%2f%2fevil.example",
    "/%5c%5cevil.example",
    "/a\\b",
    "/dashboard\r\nSet-Cookie: x",
    "/../etc/passwd",
    "/..",
  ]) {
    assert.equal(resolveRedirect(bad), "/dashboard", `should reject ${bad}`);
  }
});

test("redirect validator falls back on garbage and empty input", async () => {
  const { resolveRedirect } = await lib("redirects.ts");
  assert.equal(resolveRedirect(""), "/dashboard");
  assert.equal(resolveRedirect(null), "/dashboard");
  assert.equal(resolveRedirect(undefined), "/dashboard");
  assert.equal(resolveRedirect(42), "/dashboard");
  assert.equal(resolveRedirect({}), "/dashboard");
});

test("redirect validator never returns an auth page (no loop)", async () => {
  const { resolveRedirect } = await lib("redirects.ts");
  for (const p of ["/login", "/signup", "/forgot-password", "/reset-password"]) {
    assert.equal(resolveRedirect(p), "/dashboard", `should not redirect to ${p}`);
  }
});

test("redirect validator normalises repeated slashes but keeps the path", async () => {
  const { resolveRedirect } = await lib("redirects.ts");
  assert.equal(resolveRedirect("/dashboard//"), "/dashboard");
  assert.equal(resolveRedirect("/a//b"), "/a/b");
});

test("redirectFromSearch reads the next param safely", async () => {
  const { redirectFromSearch } = await lib("redirects.ts");
  assert.equal(redirectFromSearch("?next=/pricing"), "/pricing");
  assert.equal(redirectFromSearch("?next=//evil.example"), "/dashboard");
  assert.equal(redirectFromSearch(null), "/dashboard");
  assert.equal(redirectFromSearch(""), "/dashboard");
});

test("maskEmail hides the local part and the domain tail", async () => {
  const { maskEmail } = await lib("redirects.ts");
  const masked = maskEmail("ana.kale@example.com");
  assert.ok(!masked.includes("ana.kale"), "must not reveal the local part");
  assert.ok(!masked.includes("example.com"), "must not reveal the full domain");
  assert.ok(masked.includes("@"), "keeps the address shape");
  assert.equal(maskEmail("not-an-email"), "your email address");
});

test("normaliseEmail lower-cases and trims", async () => {
  const { normaliseEmail } = await lib("redirects.ts");
  assert.equal(normaliseEmail("  Ana.Kale@Example.COM "), "ana.kale@example.com");
});

test("signup schema enforces the NIST length floor, not composition", async () => {
  const { signupSchema } = await lib("schemas.ts");
  const long = "correct horse battery staple 15";
  const ok = signupSchema.safeParse({
    fullName: "Ana Kale",
    email: "ana@example.com",
    password: long,
    confirmPassword: long,
    termsAccepted: true,
  });
  assert.equal(ok.success, true);
  // A long password with no symbols or capitals is accepted.
  assert.equal(signupSchema.safeParse({
    fullName: "A",
    email: "ana@example.com",
    password: "alllowercaselettersandnumbers15",
    termsAccepted: true,
  }).success, false, "name too short must fail");
  // 14 characters fails the floor.
  assert.equal(signupSchema.safeParse({
    fullName: "Ana Kale",
    email: "ana@example.com",
    password: "abcdefghijklmn",
    termsAccepted: true,
  }).success, false, "14 characters must fail");
  // Terms are required and must be true.
  assert.equal(signupSchema.safeParse({
    fullName: "Ana Kale",
    email: "ana@example.com",
    password: long,
    termsAccepted: false,
  }).success, false, "terms must be accepted");
});

test("login schema checks the password for presence only", async () => {
  const { loginSchema } = await lib("schemas.ts");
  assert.equal(
    loginSchema.safeParse({ email: "ana@example.com", password: "x" }).success,
    true,
    "a short password is allowed at sign-in",
  );
  assert.equal(
    loginSchema.safeParse({ email: "ana@example.com", password: "" }).success,
    false,
    "an empty password is not allowed",
  );
  assert.equal(
    loginSchema.safeParse({ email: "not-an-email", password: "x" }).success,
    false,
    "the email must be valid",
  );
});

test("reset schema requires the same length floor", async () => {
  const { resetPasswordSchema } = await lib("schemas.ts");
  assert.equal(
    resetPasswordSchema.safeParse({ password: "short", confirmPassword: "short" }).success,
    false,
  );
  assert.equal(
    resetPasswordSchema.safeParse({
      password: "a sufficiently long new password",
      confirmPassword: "a sufficiently long new password",
    }).success,
    true,
  );
});

test("fieldErrorsFrom maps issues to field names", async () => {
  const { signupSchema, fieldErrorsFrom } = await lib("schemas.ts");
  const result = signupSchema.safeParse({ email: "bad", termsAccepted: true });
  assert.equal(result.success, false);
  const fe = fieldErrorsFrom(result.error);
  assert.ok(fe.email, "email error mapped");
  assert.ok(fe.fullName, "fullName error mapped");
  assert.ok(fe.password, "password error mapped");
});

test("password guidance is length-based and never claims strength from length", async () => {
  const { assessPassword, passwordGuidance, passwordStatusText } = await lib("password.ts");
  assert.equal(assessPassword("").kind, "empty");
  assert.equal(assessPassword("short").kind, "too-short");
  assert.equal(assessPassword("passwordpassword").kind, "too-common");
  assert.equal(assessPassword("a good length passphrase indeed").kind, "good-length");
  assert.match(passwordGuidance("short"), /15/);
  assert.doesNotMatch(passwordStatusText("a good length passphrase indeed"), /strong/i);
});

test("password length counts Unicode code points, not UTF-16 units", async () => {
  const { passwordLength, assessPassword } = await lib("password.ts");
  const emoji = "pass" + "🔑".repeat(11);
  assert.equal(passwordLength(emoji), 15, "each emoji counts as one");
  assert.equal(assessPassword(emoji).kind, "meets-minimum");
});

test("error mapping hides enumeration and never echoes the raw message", async () => {
  const { mapSupabaseError, errorFromResponse, notConnectedError } = await lib("errors.ts");

  const invalid = mapSupabaseError({ code: "invalid_credentials", message: "User not found" });
  assert.equal(invalid.kind, "invalid-credentials");
  assert.doesNotMatch(invalid.message, /not found/i, "must not echo the raw message");

  const exists = mapSupabaseError({ code: "user_already_exists" });
  const wrong = mapSupabaseError({ code: "invalid_credentials" });
  assert.notEqual(exists.message, wrong.message, "sign-up and sign-in messages differ by context");

  const rate = mapSupabaseError({ code: "over_request_rate_limit", status: 429 });
  assert.equal(rate.kind, "rate-limited");
  assert.ok(rate.retryAfterSeconds > 0);

  const network = mapSupabaseError({ name: "AuthRetryableFetchError", status: 0 });
  assert.equal(network.kind, "network");

  const unknown = mapSupabaseError({ code: "something_new", status: 500 });
  assert.equal(unknown.kind, "server-error");

  const notConnected = notConnectedError("sign-up");
  assert.equal(notConnected.kind, "not-connected");
  assert.match(notConnected.message, /not connected/i);

  const resp = errorFromResponse(new Response(null, { status: 404 }), null, "sign in");
  assert.equal(resp.kind, "not-connected");
});

test("scratch transpile dir is cleaned up", async () => {
  if (existsSync(scratch)) rmSync(scratch, { recursive: true, force: true });
  assert.equal(existsSync(scratch), false);
});

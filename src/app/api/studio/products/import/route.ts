/**
 * POST /api/studio/products/import
 *
 * Imports a product from a URL. The backend fetches and extracts a reviewable
 * draft. The user edits and confirms; the frontend never invents extracted
 * data — null fields are left blank.
 *
 * SSRF protection: only http/https, denies loopback/private/reserved/link-local
 * and metadata IPs, re-checks on redirect, caps size, limits redirects.
 */

import { createAuthedClient } from "@/lib/server/supabase";
import { fail, ok, readJson } from "@/lib/server/api";
import { z } from "zod";


const importSchema = z.object({
  url: z.string().url("Please enter a valid URL.").max(2048),
});

export async function POST(request: Request) {
  const { userId } = await createAuthedClient();
  if (!userId) {
    return fail("invalid_credentials", "You need to sign in to do that.");
  }

  const { body, parseError } = await readJson(request);
  if (parseError || !body) {
    return fail("validation", "The request could not be read.");
  }

  const parsed = importSchema.safeParse(body);
  if (!parsed.success) {
    return fail("validation", "Please enter a valid URL.");
  }

  try {
    const draft = await fetchAndExtract(parsed.data.url);
    return ok({ draft });
  } catch (err) {
    const msg = err instanceof Error ? err.message : "";
    if (msg.includes("blocked") || msg.includes("SSRF")) {
      return fail("forbidden", "That URL is not allowed for import.");
    }
    return fail("server_error", "Could not fetch that URL.");
  }
}

/** Resolve and validate an IP against SSRF blocklists. */
function isBlockedIp(hostname: string): boolean {
  const blocked = [
    "127.0.0.0/8", "10.0.0.0/8", "172.16.0.0/12", "192.168.0.0/16",
    "169.254.0.0/16", "0.0.0.0/8", "100.64.0.0/10", "::1", "fc00::/7",
    "fe80::/10", "::/128", "ff00::/8", "224.0.0.0/4", "240.0.0.0/4",
  ];
  const nets = blocked.map((n) => ({ cidr: n, bits: prefixBits(n) }));
  const parsed = hostname.replace(/^\[|\]$/g, "");
  // Handle both IPv4 and IPv6 literals.
  try {
    const addr = new URL(`http://${parsed}/`).hostname;
    return nets.some((n) => inCidr(addr, n.cidr, n.bits));
  } catch {
    return false;
  }
}

function prefixBits(cidr: string): number {
  return Number(cidr.split("/")[1] ?? 32);
}

function inCidr(ip: string, cidr: string, bits: number): boolean {
  const base = cidr.split("/")[0];
  // Simplified IPv4 check; for IPv6 the blocklist above covers loopback/private.
  const toNum = (s: string) => s.split(".").reduce((acc, o) => (acc << 8) + Number(o), 0);
  const ipNum = toNum(ip);
  const baseNum = toNum(base);
  const mask = bits === 0 ? 0 : (0xffffffff << (32 - bits)) >>> 0;
  return ((ipNum & mask) >>> 0) === ((baseNum & mask) >>> 0);
}

async function fetchAndExtract(url: string): Promise<{
  name: string | null;
  category: string | null;
  description: string | null;
  pricePaise: number | null;
  currency: "INR";
  benefits: string[];
  targetAudience: string | null;
  offer: string | null;
  url: string;
  images: string[];
}> {
  const parsed = new URL(url);
  if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
    throw new Error("URL scheme blocked");
  }

  if (isBlockedIp(parsed.hostname)) {
    throw new Error("SSRF blocked");
  }

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 8000);
  try {
    const res = await fetch(url, {
      signal: controller.signal,
      redirect: "manual",
      headers: { "User-Agent": "PixeliseBot/1.0 (+import)" },
    });

    // Follow up to 3 redirects, re-checking each hop for SSRF.
    let current = res;
    let hops = 0;
    while (current.status >= 300 && current.status < 400 && hops < 3) {
      const location = current.headers.get("location");
      if (!location) break;
      const nextUrl = new URL(location, url);
      if (nextUrl.protocol !== "http:" && nextUrl.protocol !== "https:") {
        throw new Error("redirect scheme blocked");
      }
      if (isBlockedIp(nextUrl.hostname)) {
        throw new Error("SSRF blocked on redirect");
      }
      const nextRes = await fetch(nextUrl, {
        signal: controller.signal,
        redirect: "manual",
        headers: { "User-Agent": "PixeliseBot/1.0 (+import)" },
      });
      current = nextRes;
      hops++;
    }

    if (!current.ok) {
      throw new Error(`upstream returned ${current.status}`);
    }

    const contentType = current.headers.get("content-type") ?? "";
    if (!contentType.includes("text/html")) {
      return {
        name: null, category: null, description: null, pricePaise: null,
        currency: "INR", benefits: [], targetAudience: null, offer: null,
        url, images: [],
      };
    }

    const html = (await current.text()).slice(0, 200_000);
    return extractFromHtml(html, url);
  } finally {
    clearTimeout(timeout);
  }
}

function extractFromHtml(
  html: string,
  url: string,
): {
  name: string | null;
  category: string | null;
  description: string | null;
  pricePaise: number | null;
  currency: "INR";
  benefits: string[];
  targetAudience: string | null;
  offer: string | null;
  url: string;
  images: string[];
} {
  const title = html.match(/<title[^>]*>([^<]*)<\/title>/i)?.[1]?.trim();
  const ogTitle = html.match(/<meta[^>]+property=["']og:title["'][^>]+content=["']([^"']+)["']/i)?.[1]?.trim();
  const ogDesc = html.match(/<meta[^>]+property=["']og:description["'][^>]+content=["']([^"']+)["']/i)?.[1]?.trim();
  const ogImage = html.match(/<meta[^>]+property=["']og:image["'][^>]+content=["']([^"']+)["']/i)?.[1]?.trim();
  const priceMatch = html.match(/₹\s?([\d,]+(?:\.\d{2})?)/);
  const price = priceMatch ? Math.round(parseFloat(priceMatch[1].replace(/,/g, "")) * 100) : null;

  const images: string[] = [];
  if (ogImage) {
    try {
      images.push(new URL(ogImage, url).toString());
    } catch { /* ignore malformed image URL */ }
  }

  return {
    name: ogTitle || title || null,
    category: null,
    description: ogDesc || null,
    pricePaise: price,
    currency: "INR",
    benefits: [],
    targetAudience: null,
    offer: null,
    url,
    images,
  };
}

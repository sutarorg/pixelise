import type { Metadata } from "next";
import Link from "next/link";
import { pageMetadata } from "@/lib/metadata";
import { LegalPage } from "@/components/pages/legal-page";
import { JsonLd } from "@/components/layout/json-ld";
import { absoluteUrl, siteConfig } from "@/config/site";

const DESCRIPTION =
  "Review the Pixelise Acceptable Use Policy to understand permitted platform usage, content requirements, prohibited activities and responsible AI content creation.";

export const metadata: Metadata = pageMetadata({
  title: "Acceptable Use Policy",
  description: DESCRIPTION,
  path: "/acceptable-use",
  keywords: [
    "Pixelise acceptable use policy",
    "AI content policy",
    "AI video generation guidelines",
  ],
});

export default function AcceptableUsePage() {
  return (
    <>
      <LegalPage
        title="Acceptable use policy"
        href="/acceptable-use"
        summary="Permitted platform use, prohibited content, AI transparency requirements and responsible ad guidelines."
      >
        <h2 id="purpose">1. Purpose</h2>
        <p>
          This Acceptable Use Policy governs how you use Pixelise to draft scripts, upload product materials, and
          generate AI UGC-style video advertisements. It forms part of our{" "}
          <Link href="/terms">Terms of Service</Link> and works alongside our{" "}
          <Link href="/ai-disclosure">AI Disclosure</Link>.
        </p>

        <h2 id="permitted-use">2. Permitted usage</h2>
        <p>You may use Pixelise to:</p>
        <ul>
          <li>create commercial short-form vertical video ads for products and services you own or are authorised to market;</li>
          <li>produce client advertising concepts if you operate a marketing agency under valid client authorisation;</li>
          <li>test hooks, scripts, and product angles using Pixelise’s fictional AI creators in accordance with applicable law and advertising platform rules.</li>
        </ul>

        <h2 id="transparency">3. Truthfulness and AI transparency</h2>
        <ul>
          <li>
            <strong>No deceptive endorsements.</strong> You must never present a Pixelise AI creator as a real human
            customer, employee, doctor, licensed professional, or someone who has personally used your product.
          </li>
          <li>
            <strong>Substantiated claims.</strong> All claims in your scripts and finished ads must be truthful,
            accurate, and backed by evidence, in line with the Advertising Standards Council of India (ASCI) code and
            Indian consumer protection law.
          </li>
          <li>
            <strong>Synthetic media disclosure.</strong> Disclose AI-generated presenters clearly using platform AI
            disclosure toggles or on-screen notices where appropriate or required by law or ad-network policies.
          </li>
        </ul>

        <h2 id="prohibited-content">4. Prohibited content and activities</h2>
        <p>You may not use Pixelise to generate, upload, or distribute content that:</p>
        <ul>
          <li>impersonates or replicates the likeness, voice, or identity of any real person, celebrity, or public figure without explicit legal permission;</li>
          <li>makes false, misleading, or unsubstantiated medical, health, therapeutic, weight-loss, financial, investment, or “guaranteed results” claims;</li>
          <li>involves minors inappropriately, or advertises illegal, banned, counterfeit, or age-restricted products where prohibited;</li>
          <li>is sexually explicit, abusive, harassing, violent, defamatory, or hateful toward any individual or protected group;</li>
          <li>infringes third-party copyright, trademark, trade dress, privacy, or publicity rights;</li>
          <li>attempts to bypass platform moderation, extract creator portraits for standalone use outside Pixelise outputs, automate bulk scraping, or disrupt Pixelise infrastructure.</li>
        </ul>

        <h2 id="enforcement">5. Enforcement and reporting</h2>
        <p>
          We may block generation requests, remove violating outputs, or suspend accounts that breach this policy or
          create legal or safety risk for Pixelise or third parties. To report misuse or an output of concern, reach
          us through our <Link href="/contact">contact form</Link>.
        </p>
      </LegalPage>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "WebPage",
          name: "Acceptable Use Policy | Pixelise",
          description: DESCRIPTION,
          url: absoluteUrl("/acceptable-use"),
          isPartOf: { "@type": "WebSite", name: siteConfig.name, url: siteConfig.url },
        }}
      />
    </>
  );
}

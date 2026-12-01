import type { Metadata } from "next";
import Link from "next/link";
import { pageMetadata } from "@/lib/metadata";
import { LegalPage } from "@/components/pages/legal-page";
import { JsonLd } from "@/components/layout/json-ld";
import { absoluteUrl, siteConfig } from "@/config/site";

const DESCRIPTION =
  "Understand the Pixelise refund policy, including payment terms, credit purchases, eligible refunds and the procedures for requesting payment assistance.";

export const metadata: Metadata = pageMetadata({
  title: "Refund Policy",
  description: DESCRIPTION,
  path: "/refund-policy",
  keywords: [
    "Pixelise refund policy",
    "Pixelise payment terms",
    "AI video credits refund",
  ],
});

export default function RefundPolicyPage() {
  return (
    <>
      <LegalPage
        title="Refund policy"
        href="/refund-policy"
        summary="How credits, failed generations and refund requests work for Pixelise one-time packs."
      >
        <h2 id="summary">In short</h2>
        <ul>
          <li>A credit is used only when a video is delivered successfully. If generation fails, you keep the credit.</li>
          <li>Unused packs can be refunded on request within 14 days of purchase.</li>
          <li>Credits already used to deliver videos are generally not refundable, because the AI processing cost has already been incurred.</li>
          <li>If you were charged in error or more than once, we will refund the extra charge.</li>
        </ul>

        <h2 id="failed">1. Failed or incomplete generations</h2>
        <p>
          Video generation runs in the background. If it fails, times out or returns no usable file, no credit is
          deducted. If a credit was deducted and you didn’t receive a video, contact us and we will restore it after
          checking our records.
        </p>

        <h2 id="unused">2. Unused packs</h2>
        <p>
          If you haven’t used any credits from a pack, you can request a full refund of that pack within 14 days of
          purchase. After 14 days, or once you have used any credit from the pack, the pack is not refundable except as
          described below or where the law requires a refund.
        </p>

        <h2 id="quality">3. Videos you’re not happy with</h2>
        <p>
          AI video varies between generations, and we don’t guarantee exact lip-sync, speech or appearance, as
          explained on <Link href="/how-it-works">how it works</Link>. A delivered video that doesn’t meet your
          expectations isn’t automatically refundable. If a video is clearly broken, for example silent, corrupted
          or showing the wrong creator, contact us within 7 days of delivery. We will review it and, where
          appropriate, restore the credit.
        </p>

        <h2 id="errors">4. Duplicate or incorrect charges</h2>
        <p>
          If you were charged more than once for the same order, or charged without receiving credits, contact us. We
          will investigate and refund any incorrect amount.
        </p>

        <h2 id="how">5. How to request a refund</h2>
        <ol>
          <li>Use our <Link href="/contact">contact form</Link> and choose “Billing &amp; refunds”.</li>
          <li>Include the email address on your account, the pack and the purchase date.</li>
          <li>We aim to reply within two working days.</li>
        </ol>
        <p>
          Approved refunds are processed through our payment provider, Dodo Payments, back to your original payment
          method. Banks and payment networks usually take 5–10 working days to show the refund, and sometimes longer.
          Refunded credits are removed from your balance.
        </p>

        <h2 id="rights">6. Your legal rights</h2>
        <p>
          This policy doesn’t affect your rights under Indian consumer protection law or other laws that apply to
          you.
        </p>
      </LegalPage>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "WebPage",
          name: "Refund Policy | Pixelise",
          description: DESCRIPTION,
          url: absoluteUrl("/refund-policy"),
          isPartOf: { "@type": "WebSite", name: siteConfig.name, url: siteConfig.url },
        }}
      />
    </>
  );
}

import type { Metadata } from "next";
import Link from "next/link";
import { pageMetadata } from "@/lib/metadata";
import { LegalPage } from "@/components/pages/legal-page";
import { JsonLd } from "@/components/layout/json-ld";
import { videoSpec } from "@/config/product";
import { absoluteUrl, siteConfig } from "@/config/site";

const DESCRIPTION =
  "Read the Pixelise Terms of Service to understand the terms, conditions, responsibilities and policies governing your use of the Pixelise platform.";

export const metadata: Metadata = pageMetadata({
  title: "Terms of Service",
  description: DESCRIPTION,
  path: "/terms",
  keywords: [
    "Pixelise terms of service",
    "Pixelise terms and conditions",
  ],
});

export default function TermsPage() {
  return (
    <>
      <LegalPage
        title="Terms of service"
        href="/terms"
        summary="The agreement between you and Pixelise when you use our website and service."
      >
        <h2 id="agreement">1. Agreement</h2>
        <p>
          By creating an account or using Pixelise, you agree to these Terms, our{" "}
          <Link href="/privacy-policy">Privacy Policy</Link>, our{" "}
          <Link href="/refund-policy">Refund Policy</Link>, our{" "}
          <Link href="/acceptable-use">Acceptable Use Policy</Link> and our{" "}
          <Link href="/ai-disclosure">AI Disclosure</Link>. If you use Pixelise for a company or a client, you confirm
          that you have authority to bind them. You must be at least 18 years old.
        </p>

        <h2 id="service">2. The service</h2>
        <p>
          Pixelise lets you create short AI-generated video ads. You provide product information, choose one of our
          fictional AI creators, approve a script, and we generate a video. The standard output is a{" "}
          {videoSpec.durationSeconds}-second, {videoSpec.resolution}, {videoSpec.aspectRatio} {videoSpec.format} with
          audio. We use third-party AI models, currently from xAI, to generate scripts and videos.
        </p>
        <p>
          AI output is probabilistic. We don’t guarantee that a video will exactly match your script, that lip
          movement will match speech, that a creator will look identical across videos, or that product details will
          be reproduced perfectly. We may change models, features or limits to keep the service working well, and will
          tell you about material changes.
        </p>

        <h2 id="accounts">3. Accounts</h2>
        <p>
          Keep your login secure and tell us promptly about any unauthorised use. You are responsible for activity
          under your account. We may suspend accounts that break these Terms or put the service or others at risk.
        </p>

        <h2 id="credits">4. Credits and payment</h2>
        <ul>
          <li>Credits are sold in one-time packs. There are no subscriptions and nothing renews automatically.</li>
          <li>One credit creates one video. A credit is deducted only when a video is delivered successfully.</li>
          <li>Credits are added to your account only after our payment provider confirms your payment.</li>
          <li>Prices are in INR. Our payment provider, Dodo Payments, acts as merchant of record and calculates any applicable tax, such as GST, shown at checkout.</li>
          <li>Credits have no cash value, cannot be transferred between accounts, and cannot be resold.</li>
          <li>We have not set an expiry date for credits. If we ever introduce one, it will apply only to packs bought after we announce it, and it will be shown before you buy.</li>
        </ul>
        <p>Refunds are covered by our <Link href="/refund-policy">Refund Policy</Link>.</p>

        <h2 id="your-content">5. Your inputs</h2>
        <p>
          You keep ownership of the product images, text and other material you upload (“Inputs”). You give us a
          limited licence to use Inputs only to provide the service to you. You confirm that you have the rights to
          your Inputs, and that using them with Pixelise won’t infringe anyone’s rights or break the law.
        </p>

        <h2 id="output">6. Generated videos</h2>
        <p>
          As between you and Pixelise, and subject to these Terms and the terms of our AI providers, you may use the
          videos and scripts generated for you (“Output”) for lawful commercial purposes, including advertising your
          own or your clients’ products on any platform. We don’t claim ownership of your Output. Because AI tools can
          produce similar results for different users, we can’t promise your Output is unique. Copyright protection
          for AI-generated material is uncertain in many countries, including India.
        </p>
        <p>
          Pixelise creators are fictional, AI-generated personas owned by Pixelise. You may use them in your Output, but
          you may not extract or use a creator’s likeness outside Pixelise Output, or claim the creator is a real
          person.
        </p>

        <h2 id="acceptable-use">7. Acceptable use</h2>
        <p>You must not use Pixelise to create or publish content that:</p>
        <ul>
          <li>presents an AI creator as a real person, a real customer, or someone who has actually used your product;</li>
          <li>makes false, misleading or unsubstantiated claims, including health, medical, financial or “guaranteed results” claims;</li>
          <li>imitates or impersonates a real person, celebrity or brand without permission;</li>
          <li>advertises products or services that are illegal or restricted, or targets minors inappropriately;</li>
          <li>is sexual, hateful, harassing, violent or discriminatory, or otherwise breaks the law or platform advertising policies;</li>
          <li>infringes intellectual property, privacy or publicity rights.</li>
        </ul>
        <p>
          You are responsible for your ads, including compliance with the Advertising Standards Council of India
          (ASCI) code, consumer protection law and each ad platform’s policies. We may refuse to generate, or remove,
          content that we reasonably believe breaks these rules.
        </p>

        <h2 id="disclaimers">8. Disclaimers and liability</h2>
        <p>
          Pixelise is provided “as is” and “as available”, to the extent the law allows. We don’t promise that ads made
          with Pixelise will achieve any particular sales, reach or performance. To the extent permitted by law, our
          total liability for any claim relating to the service is limited to the amount you paid us in the three
          months before the claim arose. Nothing in these Terms limits liability that cannot legally be limited.
        </p>

        <h2 id="indemnity">9. Indemnity</h2>
        <p>
          You agree to compensate Pixelise for reasonable losses arising from your Inputs, your ads, or your breach of
          these Terms, to the extent permitted by law.
        </p>

        <h2 id="termination">10. Ending the agreement</h2>
        <p>
          You can stop using Pixelise and delete your account at any time. We may suspend or end your access if you
          seriously or repeatedly break these Terms. On termination, sections that by their nature should survive will
          continue to apply.
        </p>

        <h2 id="law">11. Governing law</h2>
        <p>
          These Terms are governed by the laws of India. Courts in India will have jurisdiction, subject to any
          mandatory consumer rights you have.
        </p>

        <h2 id="contact">12. Contact</h2>
        <p>
          Questions about these Terms? Use our <Link href="/contact">contact form</Link>.
        </p>
      </LegalPage>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "WebPage",
          name: "Terms of Service | Pixelise",
          description: DESCRIPTION,
          url: absoluteUrl("/terms"),
          isPartOf: { "@type": "WebSite", name: siteConfig.name, url: siteConfig.url },
        }}
      />
    </>
  );
}

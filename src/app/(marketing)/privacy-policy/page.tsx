import type { Metadata } from "next";
import Link from "next/link";
import { pageMetadata } from "@/lib/metadata";
import { LegalPage } from "@/components/pages/legal-page";
import { JsonLd } from "@/components/layout/json-ld";
import { absoluteUrl, siteConfig } from "@/config/site";

const DESCRIPTION =
  "Learn how Pixelise collects, processes, stores and protects your personal information. Read our privacy policy to understand your data rights and privacy practices.";

export const metadata: Metadata = pageMetadata({
  title: "Privacy Policy",
  description: DESCRIPTION,
  path: "/privacy-policy",
  keywords: [
    "Pixelise privacy policy",
    "Pixelise data protection",
    "Pixelise user privacy",
  ],
});

export default function PrivacyPolicyPage() {
  return (
    <>
      <LegalPage
        title="Privacy policy"
        href="/privacy-policy"
        summary="What we collect, why we collect it, who helps us process it, and how you can control it."
      >
        <h2 id="who-we-are">1. Who we are</h2>
        <p>
          Pixelise (“Pixelise”, “we”, “us”) provides a self-serve web service for creating AI-generated, creator-style
          video advertisements. This policy explains how we handle personal data when you visit our website, create
          an account, buy credits, generate videos or contact us. We intend to process personal data in line with
          India’s Digital Personal Data Protection Act, 2023 and its rules, and other laws that apply to us.
        </p>

        <h2 id="what-we-collect">2. Data we collect</h2>
        <h3>Information you give us</h3>
        <ul>
          <li><strong>Account details:</strong> name, email address and login credentials, or the identity details shared by a sign-in provider you choose.</li>
          <li><strong>Product inputs:</strong> product names, descriptions, URLs and images you upload to create videos.</li>
          <li><strong>Scripts and choices:</strong> the scripts you edit and approve, and the creator, language, objective and tone you select.</li>
          <li><strong>Messages:</strong> what you send through our contact form or support emails, including your name, email, optional company name and topic.</li>
        </ul>
        <h3>Information created when you use Pixelise</h3>
        <ul>
          <li><strong>Generated content:</strong> the scripts and videos produced for you.</li>
          <li><strong>Transactions:</strong> packs purchased, amounts, credit balances and usage. Payment card or UPI details are collected and processed by our payment provider, not stored by us.</li>
          <li><strong>Technical data:</strong> IP address, browser and device type, pages visited, and timestamps, used for security, fraud prevention and to keep the service working.</li>
        </ul>
        <p>
          We don’t knowingly collect data from children. Pixelise is intended for businesses and adults aged 18 and
          over.
        </p>

        <h2 id="how-we-use">3. How we use data</h2>
        <ul>
          <li>To provide the service: creating your account, generating scripts and videos, storing and delivering your files.</li>
          <li>To process payments, add credits to your balance after a verified payment, and keep financial records required by law.</li>
          <li>To send service emails, such as sign-in links, receipts and notices that a video is ready.</li>
          <li>To respond to your messages and support requests.</li>
          <li>To protect the service: preventing abuse, fraud, and content that breaks our <Link href="/terms">Terms</Link> and <Link href="/acceptable-use">Acceptable Use Policy</Link>.</li>
          <li>To improve Pixelise using aggregated or de-identified usage information.</li>
        </ul>
        <p>
          We don’t sell your personal data. We don’t use your uploaded product images or generated videos to train our
          own AI models.
        </p>

        <h2 id="processors">4. Service providers who process data for us</h2>
        <p>We use trusted providers to run Pixelise. Each one processes data only to provide its service to us:</p>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th scope="col">Provider</th>
                <th scope="col">Purpose</th>
              </tr>
            </thead>
            <tbody>
              <tr><td>Vercel</td><td>Website and application hosting</td></tr>
              <tr><td>Supabase</td><td>Database, authentication and background job processing</td></tr>
              <tr><td>Cloudflare (R2)</td><td>Private storage of uploaded images and generated videos</td></tr>
              <tr><td>xAI</td><td>AI script drafting and video generation from your approved inputs</td></tr>
              <tr><td>Dodo Payments</td><td>Payment processing as merchant of record, including tax calculation</td></tr>
              <tr><td>Resend</td><td>Sending transactional emails and delivering contact-form messages to our team</td></tr>
            </tbody>
          </table>
        </div>
        <p>
          Some providers may process data outside India. Where that happens, we rely on the safeguards the law
          requires. When you generate a video, your approved script, the creator’s portrait and your product inputs are
          sent to xAI for processing, subject to xAI’s terms for API customers.
        </p>

        <h2 id="storage">5. Storage and security</h2>
        <p>
          Uploaded images and generated videos are kept in private storage. They are not publicly listed and are
          shared only through short-lived, signed links when you or our systems need them. We use encryption in
          transit, access controls and logging. No system is perfectly secure, and if a breach affecting your
          personal data occurs, we will notify you and the authorities as the law requires.
        </p>

        <h2 id="retention">6. How long we keep data</h2>
        <p>
          We keep account data and your content while your account is active. If you delete your account, we delete or
          anonymise your personal data and content within a reasonable period, except for records we must keep by law,
          such as tax and payment records, or to resolve disputes and prevent fraud. Contact-form messages are kept for
          as long as needed to deal with your request and any follow-up.
        </p>

        <h2 id="your-rights">7. Your rights and choices</h2>
        <p>Subject to applicable law, you can ask us to:</p>
        <ul>
          <li>give you a summary of the personal data we hold about you and how we process it;</li>
          <li>correct, complete or update inaccurate data;</li>
          <li>erase your data where we no longer need it;</li>
          <li>withdraw consent where we rely on consent, without affecting earlier processing;</li>
          <li>nominate another person to exercise your rights if you die or become unable to do so.</li>
        </ul>
        <p>
          To make a request or raise a grievance, use our <Link href="/contact">contact form</Link> and choose
          “Privacy or data request”. We will verify your identity and respond within the time the law requires. If you
          are not satisfied, you may complain to the Data Protection Board of India once it is accepting complaints.
        </p>

        <h2 id="cookies">8. Cookies</h2>
        <p>
          The marketing website uses only the cookies and local storage needed for it to work and stay secure. After
          you sign in, we use essential cookies to keep you logged in. If we later add analytics or advertising
          cookies, we will update this policy and ask for consent where required.
        </p>

        <h2 id="changes">9. Changes to this policy</h2>
        <p>
          We will post updates on this page and change the “last updated” date. For significant changes, we will also
          notify account holders by email.
        </p>
      </LegalPage>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "WebPage",
          name: "Privacy Policy | Pixelise",
          description: DESCRIPTION,
          url: absoluteUrl("/privacy-policy"),
          isPartOf: { "@type": "WebSite", name: siteConfig.name, url: siteConfig.url },
        }}
      />
    </>
  );
}

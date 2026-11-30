import type { Metadata } from "next";
import { pageMetadata } from "@/lib/metadata";
import Link from "next/link";
import { Mail, ReceiptText, ShieldCheck } from "lucide-react";
import { PageHero } from "@/components/pages/page-hero";
import { ContactForm } from "@/components/pages/contact-form";

export const metadata: Metadata = pageMetadata({
  title: "Contact Pixelise",
  description:
    "Contact the Pixelise team about AI UGC video ads, pricing, billing, refunds, partnerships or privacy requests.",
  path: "/contact",
});

const notes = [
  { icon: Mail, title: "We reply by email", body: "Replies go to the email address you enter, usually within two working days (Monday–Friday, IST)." },
  { icon: ReceiptText, title: "Billing questions", body: "Include the email you signed up with. Never send card or UPI details through this form." },
  { icon: ShieldCheck, title: "Privacy requests", body: "Choose “Privacy or data request” to ask for access to, correction of, or deletion of your data." },
];

export default function ContactPage() {
  return (
    <>
      <PageHero
        eyebrow="Contact"
        title="Talk to the Pixelise team."
        description="Questions about creators, pricing, refunds or using Pixelise for your agency? Send us a message."
        crumbs={[{ label: "Contact", href: "/contact" }]}
      />
      <section className="bg-magenta-field py-14 md:py-20">
        <div className="px-container grid gap-10 lg:grid-cols-[1fr_1.6fr] lg:gap-14">
          <div className="space-y-6">
            {notes.map((n) => (
              <div key={n.title} className="flex gap-4">
                <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-white/15 text-white">
                  <n.icon className="size-5" strokeWidth={1.6} aria-hidden="true" />
                </span>
                <div>
                  <h2 className="font-display text-base font-semibold text-white">{n.title}</h2>
                  <p className="mt-1 text-sm leading-relaxed text-white/80">{n.body}</p>
                </div>
              </div>
            ))}
            <p className="text-sm text-white/80">
              Looking for a quick answer? Try the <Link href="/faq" className="text-white underline underline-offset-4">FAQ</Link>.
            </p>
          </div>
          <ContactForm />
        </div>
      </section>
    </>
  );
}

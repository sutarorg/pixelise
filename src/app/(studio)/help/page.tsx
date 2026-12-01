"use client";

/**
 * Studio help: contact via the real contact route and troubleshooting for the
 * common Studio situations. No fake support inbox or fabricated answers.
 */

import Link from "next/link";
import { StudioPageHeader } from "@/components/studio/studio-page-header";
import { StudioButtonLink } from "@/components/studio/studio-button-link";
import {
  AlertTriangle,
  Coins,
  Clock,
  Download,
  CircleAlert,
  Mail,
} from "lucide-react";

const TOPICS = [
  {
    icon: AlertTriangle,
    title: "A generation failed",
    body: "If a generation reports Failed or Needs review, you haven't been charged for a successful video. You can retry from the result page once it's marked retryable, or start a new generation.",
    action: { href: "/videos", label: "View your videos" },
  },
  {
    icon: Coins,
    title: "Credits and billing",
    body: "One credit generates one 15-second, 720p, 9:16 video. Credits are added only after a confirmed, verified payment. Check your balance and purchase history for the exact status.",
    action: { href: "/credits", label: "Open credits" },
  },
  {
    icon: Clock,
    title: "Payment still pending",
    body: "A purchase shows Processing until the payment provider confirms it. Credits are added after that confirmation — we never mark a payment as successful before it is.",
    action: { href: "/purchases", label: "View purchases" },
  },
  {
    icon: Download,
    title: "Downloading a video",
    body: "Videos are served through short-lived secure links. If a download link has expired, open the video again to get a fresh link. If your browser can't play the file, use the download link.",
    action: { href: "/videos", label: "Open videos" },
  },
  {
    icon: CircleAlert,
    title: "Creators and AI disclosure",
    body: "All creators are AI-generated, fictional adults (21+). Lite uses a single start image per generation — there is no voice reference, identity model or likeness upload.",
    action: { href: "/studio/creators", label: "Browse creators" },
  },
];

export default function HelpPage() {
  return (
    <div className="mx-auto w-full max-w-2xl">
      <StudioPageHeader
        title="Help"
        description="Get the most out of Pixelise Studio, or reach out if something isn't working."
      />

      <div className="rounded-2xl border border-px-plum-700/60 bg-px-plum-700/40 p-5">
        <h2 className="font-display text-sm font-semibold text-white">
          Contact us
        </h2>
        <p className="mt-1 text-sm text-px-mist">
          For account, billing or generation issues, send us a message through
          the contact form. We don&apos;t publish a public support inbox.
        </p>
        <StudioButtonLink href="/contact" className="mt-3">
          <Mail className="h-4 w-4" aria-hidden="true" />
          Contact Pixelise
        </StudioButtonLink>
      </div>

      <div className="mt-5 space-y-3">
        {TOPICS.map((topic) => {
          const Icon = topic.icon;
          return (
            <div
              key={topic.title}
              className="rounded-2xl border border-px-plum-700/60 bg-px-plum-700/40 p-5"
            >
              <div className="flex items-start gap-3">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-px-plum-800 text-px-pink">
                  <Icon className="h-5 w-5" aria-hidden="true" />
                </div>
                <div className="min-w-0 flex-1">
                  <h3 className="font-display text-sm font-semibold text-white">
                    {topic.title}
                  </h3>
                  <p className="mt-1 text-sm text-px-mist">{topic.body}</p>
                  <Link
                    href={topic.action.href}
                    className="mt-2 inline-flex items-center gap-1 text-xs font-medium text-px-pink underline-offset-4 hover:underline"
                  >
                    {topic.action.label}
                  </Link>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

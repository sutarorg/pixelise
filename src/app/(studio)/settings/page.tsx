"use client";

/**
 * Settings index: links to the profile and notification settings.
 */

import Link from "next/link";
import { StudioPageHeader } from "@/components/studio/studio-page-header";
import { User, Bell, ArrowRight } from "lucide-react";

const SECTIONS = [
  {
    href: "/settings/profile",
    icon: User,
    title: "Profile",
    description: "Your name and business name shown across the Studio.",
  },
  {
    href: "/settings/notifications",
    icon: Bell,
    title: "Notifications",
    description: "Choose which emails you receive. Transactional messages can't be turned off.",
  },
];

export default function SettingsPage() {
  return (
    <div className="mx-auto w-full max-w-2xl">
      <StudioPageHeader title="Settings" description="Manage your account and preferences." />
      <ul className="space-y-3">
        {SECTIONS.map((section) => {
          const Icon = section.icon;
          return (
            <li key={section.href}>
              <Link
                href={section.href}
                className="group flex items-center gap-3 rounded-2xl border border-px-plum-700/60 bg-px-plum-700/40 p-4 transition-colors hover:bg-px-plum-700/70"
              >
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-px-plum-800 text-px-pink">
                  <Icon className="h-5 w-5" aria-hidden="true" />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="font-medium text-white">{section.title}</p>
                  <p className="truncate text-xs text-px-mist">{section.description}</p>
                </div>
                <ArrowRight className="h-4 w-4 text-px-mist transition-transform group-hover:translate-x-0.5 group-hover:text-white" aria-hidden="true" />
              </Link>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

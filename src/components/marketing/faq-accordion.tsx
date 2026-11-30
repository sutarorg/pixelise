"use client";

import Link from "next/link";
import { Accordion } from "@base-ui/react/accordion";
import { Plus } from "lucide-react";
import type { FaqItem } from "@/content/faq";

/** Single-open accordion; first item open by default. Keyboard accessible via Base UI. */
export function FaqAccordion({ items, defaultOpen }: { items: FaqItem[]; defaultOpen?: string | null }) {
  return (
    <Accordion.Root
      className="flex flex-col gap-2.5"
      defaultValue={defaultOpen === null ? [] : [defaultOpen ?? items[0]?.id]}
      multiple={false}
    >
      {items.map((item) => (
        <Accordion.Item key={item.id} value={item.id} className="overflow-hidden rounded-xl bg-white text-px-ink shadow-[0_12px_30px_-24px_rgb(22_10_29/0.8)]">
          <Accordion.Header>
            <Accordion.Trigger className="group flex w-full items-center justify-between gap-4 px-5 py-4 text-left font-display text-[0.9375rem] font-semibold outline-none focus-visible:ring-2 focus-visible:ring-px-pink focus-visible:ring-inset">
              {item.question}
              <Plus className="size-4.5 shrink-0 text-px-magenta transition-transform duration-200 group-data-[panel-open]:rotate-45" aria-hidden="true" />
            </Accordion.Trigger>
          </Accordion.Header>
          <Accordion.Panel className="h-[var(--accordion-panel-height)] overflow-hidden transition-[height] duration-200 ease-out data-[ending-style]:h-0 data-[starting-style]:h-0">
            <div className="space-y-3 px-5 pb-5 text-sm leading-relaxed text-px-ink/80">
              {item.answer.map((p, i) => (
                <p key={i}>{p}</p>
              ))}
              {item.links?.length ? (
                <p className="flex flex-wrap gap-x-4 gap-y-1">
                  {item.links.map((l) => (
                    <Link key={l.href} href={l.href} className="font-medium text-px-magenta underline underline-offset-4 hover:text-px-ink">
                      {l.label}
                    </Link>
                  ))}
                </p>
              ) : null}
            </div>
          </Accordion.Panel>
        </Accordion.Item>
      ))}
    </Accordion.Root>
  );
}

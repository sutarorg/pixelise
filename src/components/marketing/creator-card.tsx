"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { ArrowUpRight, Expand, Sparkles, X } from "lucide-react";
import { Dialog } from "@base-ui/react/dialog";
import type { Creator } from "@/content/creators";
import { ButtonLink } from "@/components/layout/button-link";
import { appRoutes } from "@/config/site";
import { cn } from "@/lib/utils";

export function CreatorCard({
  creator,
  sizes,
  priority = false,
  mode = "dialog",
  className,
}: {
  creator: Creator;
  sizes: string;
  priority?: boolean;
  mode?: "dialog" | "link";
  className?: string;
}) {
  const [open, setOpen] = useState(false);

  if (mode === "link") {
    return (
      <Link
        href={`/creators/${creator.slug}`}
        className={cn(
          "group relative block aspect-[2/3] w-full overflow-hidden rounded-[10px] bg-px-plum-800 text-left shadow-[0_10px_30px_-15px_rgb(0_0_0/0.6)] ring-1 ring-white/10 outline-none transition-transform duration-200 hover:-translate-y-0.5 focus-visible:ring-2 focus-visible:ring-white",
          className,
        )}
        aria-label={`Meet ${creator.displayName} — ${creator.category} AI creator`}
      >
        <Image
          src={creator.previewImage}
          alt={`AI-generated portrait of ${creator.displayName}, fictional ${creator.category} creator`}
          fill
          sizes={sizes}
          priority={priority}
          className="object-cover transition-[transform,filter] duration-300 group-hover:scale-[1.04] group-hover:brightness-110 motion-reduce:transition-none motion-reduce:group-hover:scale-100"
        />
        <span aria-hidden="true" className="absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-black/80 via-black/30 to-transparent" />
        <span
          aria-hidden="true"
          className="absolute top-2 right-2 inline-flex size-7 items-center justify-center rounded-full bg-black/45 text-white backdrop-blur-sm transition-colors group-hover:bg-px-pink"
        >
          <ArrowUpRight className="size-3.5" />
        </span>
        <span className="absolute inset-x-0 bottom-0 p-3">
          <span className="block font-display text-[0.9375rem] font-semibold leading-tight text-white">{creator.displayName}</span>
          <span className="mt-0.5 block text-[0.75rem] leading-tight text-white/80">{creator.category}</span>
        </span>
      </Link>
    );
  }

  return (
    <Dialog.Root open={open} onOpenChange={setOpen}>
      <Dialog.Trigger
        className={cn(
          "group relative block aspect-[2/3] w-full overflow-hidden rounded-[10px] bg-px-plum-800 text-left shadow-[0_10px_30px_-15px_rgb(0_0_0/0.6)] ring-1 ring-white/10 outline-none transition-transform duration-200 hover:-translate-y-0.5 focus-visible:ring-2 focus-visible:ring-white",
          className,
        )}
        aria-label={`View ${creator.displayName}'s profile — ${creator.category}`}
      >
        <Image
          src={creator.previewImage}
          alt=""
          fill
          sizes={sizes}
          priority={priority}
          className="object-cover transition-[transform,filter] duration-300 group-hover:scale-[1.04] group-hover:brightness-110 motion-reduce:transition-none motion-reduce:group-hover:scale-100"
        />
        <span aria-hidden="true" className="absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-black/80 via-black/30 to-transparent" />
        <span
          aria-hidden="true"
          className="absolute top-2 right-2 inline-flex size-7 items-center justify-center rounded-full bg-black/45 text-white backdrop-blur-sm transition-colors group-hover:bg-px-pink"
        >
          <Expand className="size-3.5" />
        </span>
        <span className="absolute inset-x-0 bottom-0 p-3">
          <span className="block font-display text-[0.9375rem] font-semibold leading-tight text-white">{creator.displayName}</span>
          <span className="mt-0.5 block text-[0.75rem] leading-tight text-white/80">{creator.category}</span>
        </span>
      </Dialog.Trigger>
      <CreatorDialogContent creator={creator} />
    </Dialog.Root>
  );
}

function CreatorDialogContent({ creator }: { creator: Creator }) {
  return (
    <Dialog.Portal>
      <Dialog.Backdrop className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm transition-opacity duration-150 data-ending-style:opacity-0 data-starting-style:opacity-0" />
      <Dialog.Popup className="fixed top-1/2 left-1/2 z-50 grid max-h-[calc(100dvh-2rem)] w-[min(52rem,calc(100vw-2rem))] -translate-x-1/2 -translate-y-1/2 overflow-y-auto rounded-2xl bg-px-plum-800 text-white shadow-2xl ring-1 ring-white/10 outline-none transition-[opacity,transform] duration-150 data-ending-style:scale-95 data-ending-style:opacity-0 data-starting-style:scale-95 data-starting-style:opacity-0 sm:grid-cols-[minmax(0,16rem)_1fr]">
        <div className="relative aspect-[2/3] w-full max-sm:max-h-[48vh] sm:aspect-auto sm:min-h-[26rem]">
          <Image src={creator.previewImage} alt={`AI-generated portrait of ${creator.displayName}, a fictional ${creator.category} creator`} fill sizes="(min-width: 640px) 16rem, 100vw" className="object-cover object-top sm:rounded-l-2xl" />
        </div>
        <div className="flex flex-col p-6 sm:p-7">
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="eyebrow text-px-pink">{creator.category}</p>
              <Dialog.Title className="mt-2 font-display text-2xl font-semibold">{creator.displayName}</Dialog.Title>
            </div>
            <Dialog.Close className="inline-flex size-9 shrink-0 items-center justify-center rounded-lg text-white/80 hover:bg-white/10 hover:text-white" aria-label="Close profile">
              <X className="size-5" aria-hidden="true" />
            </Dialog.Close>
          </div>
          <p className="mt-3 inline-flex w-fit items-center gap-1.5 rounded-full bg-white/10 px-2.5 py-1 text-[0.75rem] font-medium text-white/90">
            <Sparkles className="size-3.5 text-px-pink" aria-hidden="true" /> AI-generated fictional creator · {creator.id}
          </p>
          <Dialog.Description className="mt-4 text-sm leading-relaxed text-white/80">{creator.personality}.</Dialog.Description>
          <dl className="mt-5 grid gap-3 text-sm">
            <div>
              <dt className="eyebrow text-px-mist">Appearance</dt>
              <dd className="mt-1 text-white/85">{creator.ageAppearance}. {creator.visualDescription}.</dd>
            </div>
            <div>
              <dt className="eyebrow text-px-mist">Styling</dt>
              <dd className="mt-1 text-white/85">{creator.styling}</dd>
            </div>
            <div>
              <dt className="eyebrow text-px-mist">Typical setting</dt>
              <dd className="mt-1 text-white/85">{creator.setting}</dd>
            </div>
            <div>
              <dt className="eyebrow text-px-mist">Tested languages</dt>
              <dd className="mt-1 text-white/85">
                {creator.testedLanguages.length > 0 ? (
                  <ul className="flex flex-wrap gap-1.5">
                    {creator.testedLanguages.map((l) => (
                      <li key={l} className="rounded-full bg-white/10 px-2 py-0.5 text-xs">{l}</li>
                    ))}
                  </ul>
                ) : (
                  "Language testing for this creator is in progress. Only verified languages will be listed here."
                )}
              </dd>
            </div>
          </dl>
          <div className="mt-6 flex flex-col gap-2 pt-2 sm:mt-auto">
            <div className="flex flex-col gap-2 sm:flex-row">
              <ButtonLink href={appRoutes.signup} size="md" className="flex-1">Use this creator</ButtonLink>
              <ButtonLink href={`/creators/${creator.slug}`} variant="outline" size="md">
                View profile
              </ButtonLink>
            </div>
            <p className="text-center text-xs text-white/55">Free sign-up required. Credits are used only when you generate a video.</p>
          </div>
        </div>
      </Dialog.Popup>
    </Dialog.Portal>
  );
}

"use client";

/**
 * Credits wallet: the real balance, the four exact credit packages (from the
 * server), a transparent ledger and checkout that redirects to the real Dodo
 * checkout. Credits are never granted optimistically — the balance only changes
 * when the backend confirms it (verified webhook, Prompt 4).
 */

import { useState } from "react";
import { useResource } from "@/lib/studio/use-resource";
import { studioClient, StudioError } from "@/lib/studio/client";
import { useStudioContext } from "@/components/studio/studio-context";
import { StudioPageHeader } from "@/components/studio/studio-page-header";
import {
  StudioErrorState,
  StudioSkeleton,
  StudioEmptyState,
} from "@/components/studio/studio-states";
import { Button } from "@/components/ui/button";
import { Coins, Check, ArrowRight, Loader2 } from "lucide-react";
import { formatPrice, formatPerVideo } from "@/config/packages";
import type { CreditLedgerEntry, CreditPackage } from "@/lib/studio/models";

export default function CreditsPage() {
  const credits = useResource(() => studioClient.credits(), []);
  const context = useStudioContext();
  const [checkoutId, setCheckoutId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function handleCheckout(packageId: string) {
    setCheckoutId(packageId);
    setError(null);
    try {
      const { checkoutUrl } = await studioClient.checkout(packageId);
      // Only navigate once the backend has created the real checkout.
      // checkoutUrl is an absolute external Dodo Payments URL.
      window.location.assign(checkoutUrl);
    } catch (cause) {
      setCheckoutId(null);
      setError(
        cause instanceof StudioError ? cause.userMessage : "Checkout could not start.",
      );
    }
  }

  return (
    <div className="mx-auto w-full max-w-5xl">
      <StudioPageHeader
        title="Credits"
        description="One credit generates one 15-second, 720p, 9:16 video. Credits never expire while our policy is under review."
      />

      {error ? (
        <div
          role="alert"
          className="mb-5 rounded-xl border border-destructive/40 bg-destructive/10 px-4 py-3 text-sm text-destructive"
        >
          {error}
        </div>
      ) : null}

      {credits.status === "loading" ? (
        <div className="grid gap-5 lg:grid-cols-3">
          <StudioSkeleton className="h-32 w-full" />
          <StudioSkeleton className="h-64 w-full" />
          <StudioSkeleton className="h-64 w-full" />
        </div>
      ) : credits.status === "error" ? (
        <StudioErrorState
          title="Can't load your credits"
          message={credits.error.userMessage}
          onRetry={credits.reload}
        />
      ) : (
        <CreditsContent
          credits={credits.data.credits}
          packages={credits.data.packages}
          ledger={credits.data.ledger}
          onCheckout={handleCheckout}
          checkoutId={checkoutId}
          onReload={() => {
            credits.reload();
            void context?.refreshCredits();
          }}
        />
      )}
    </div>
  );
}

function CreditsContent({
  credits,
  packages,
  ledger,
  onCheckout,
  checkoutId,
  onReload,
}: {
  credits: number;
  packages: CreditPackage[];
  ledger: CreditLedgerEntry[];
  onCheckout: (packageId: string) => void;
  checkoutId: string | null;
  onReload: () => void;
}) {
  return (
    <div className="grid gap-5 lg:grid-cols-3">
      {/* Balance */}
      <div className="rounded-2xl border border-px-plum-700/60 bg-px-plum-700/40 p-5">
        <div className="flex items-center gap-2 text-xs font-medium uppercase tracking-wide text-px-mist">
          <Coins className="h-4 w-4 text-px-pink" aria-hidden="true" />
          Available credits
        </div>
        <p className="mt-3 font-display text-4xl font-semibold tabular-nums text-white">
          {credits}
        </p>
        <p className="mt-1 text-sm text-px-mist">
          Each credit = one 15s 720p 9:16 video.
        </p>
        <Button variant="secondary" className="mt-4 w-full" onClick={onReload}>
          Refresh balance
        </Button>
      </div>

      {/* Packages */}
      <div className="lg:col-span-2">
        <h2 className="mb-3 font-display text-sm font-semibold text-white">
          Credit packs
        </h2>
        <ul className="grid gap-3 sm:grid-cols-2">
          {packages.map((pkg) => {
            const busy = checkoutId === pkg.id;
            return (
              <li
                key={pkg.id}
                className="flex flex-col rounded-2xl border border-px-plum-700/60 bg-px-plum-700/40 p-4"
              >
                <div className="flex items-start justify-between">
                  <div>
                    <p className="font-display text-base font-semibold text-white">
                      {pkg.name}
                    </p>
                    <p className="text-xs text-px-mist">{pkg.summary}</p>
                  </div>
                  <span className="font-display text-lg font-semibold text-px-pink">
                    {formatPrice(pkg.pricePaise)}
                  </span>
                </div>
                <div className="mt-3 flex items-center gap-2 text-xs text-px-mist">
                  <Check className="h-4 w-4 text-emerald-400" aria-hidden="true" />
                  {pkg.credits} credits · {formatPerVideo(pkg)}
                </div>
                <Button
                  className="mt-4 w-full"
                  disabled={busy}
                  onClick={() => onCheckout(pkg.id)}
                >
                  {busy ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                      Starting checkout…
                    </>
                  ) : (
                    <>
                      Buy {pkg.name}
                      <ArrowRight className="h-4 w-4" aria-hidden="true" />
                    </>
                  )}
                </Button>
              </li>
            );
          })}
        </ul>
        <p className="mt-3 text-xs text-px-mist">
          Prices include all applicable taxes. Credits are added to your account
          only after a confirmed, verified payment.
        </p>
      </div>

      {/* Ledger */}
      <div className="lg:col-span-3">
        <h2 className="mb-3 font-display text-sm font-semibold text-white">
          Credit history
        </h2>
        {ledger.length === 0 ? (
          <StudioEmptyState
            title="No credit activity yet"
            description="Your purchases and generation history will appear here once you add credits."
          />
        ) : (
          <ul className="divide-y divide-px-plum-700/60 rounded-2xl border border-px-plum-700/60 bg-px-plum-700/40">
            {ledger.map((entry) => (
              <li
                key={entry.id}
                className="flex items-center justify-between gap-3 px-4 py-3"
              >
                <div className="min-w-0">
                  <p className="text-sm font-medium text-white">
                    {LEADGER_LABELS[entry.type]}
                  </p>
                  <p className="truncate text-xs text-px-mist">
                    {new Date(entry.createdAt).toLocaleString()}
                    {entry.note ? ` · ${entry.note}` : ""}
                  </p>
                </div>
                <div className="shrink-0 text-right">
                  <p
                    className={`text-sm font-semibold tabular-nums ${
                      entry.amount >= 0 ? "text-emerald-400" : "text-destructive"
                    }`}
                  >
                    {entry.amount >= 0 ? "+" : ""}
                    {entry.amount}
                  </p>
                  <p className="text-xs text-px-mist">{entry.balanceAfter} left</p>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}

const LEADGER_LABELS: Record<CreditLedgerEntry["type"], string> = {
  purchased: "Credits purchased",
  reserved: "Credits reserved",
  consumed: "Credit spent on a video",
  released: "Reserved credits released",
  adjusted: "Adjustment",
};

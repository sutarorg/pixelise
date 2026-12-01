"use client";

/**
 * Purchases: the user's real credit-pack orders with their actual Dodo order
 * status. No invoice is shown unless the server provides one — no fabricated
 * invoices or fake "paid" marks.
 */

import { useResource } from "@/lib/studio/use-resource";
import { studioClient } from "@/lib/studio/client";
import { useStudioContext } from "@/components/studio/studio-context";
import { StudioPageHeader } from "@/components/studio/studio-page-header";
import { StudioButtonLink } from "@/components/studio/studio-button-link";
import {
  StudioErrorState,
  StudioEmptyState,
  PurchaseStatusBadge,
} from "@/components/studio/studio-states";
import { formatPrice } from "@/config/packages";
import { Receipt, ExternalLink } from "lucide-react";
import type { Purchase } from "@/lib/studio/models";

export default function PurchasesPage() {
  const purchases = useResource(() => studioClient.purchases(), []);
  const context = useStudioContext();

  return (
    <div className="mx-auto w-full max-w-3xl">
      <StudioPageHeader
        title="Purchases"
        description="Your credit-pack orders and their payment status."
        actions={
          <StudioButtonLink href="/credits">
            <Receipt className="h-4 w-4" aria-hidden="true" />
            Buy credits
          </StudioButtonLink>
        }
      />

      {purchases.status === "loading" ? (
        <div className="space-y-3" aria-hidden="true">
          <div className="h-16 w-full animate-pulse rounded-xl bg-px-plum-700/40" />
          <div className="h-16 w-full animate-pulse rounded-xl bg-px-plum-700/40" />
        </div>
      ) : purchases.status === "error" ? (
        <StudioErrorState
          title="Can't load your purchases"
          message={purchases.error.userMessage}
          onRetry={() => {
            purchases.reload();
            void context?.refreshCredits();
          }}
        />
      ) : purchases.data.purchases.length === 0 ? (
        <StudioEmptyState
          title="No purchases yet"
          description="When you buy a credit pack, your order and its status will appear here."
          icon={<Receipt className="h-7 w-7" aria-hidden="true" />}
          action={
            <StudioButtonLink href="/credits">
              <Receipt className="h-4 w-4" aria-hidden="true" />
              Buy credits
            </StudioButtonLink>
          }
        />
      ) : (
        <ul className="divide-y divide-px-plum-700/60 rounded-2xl border border-px-plum-700/60 bg-px-plum-700/40">
          {purchases.data.purchases.map((purchase) => (
            <PurchaseRow key={purchase.id} purchase={purchase} />
          ))}
        </ul>
      )}
    </div>
  );
}

function PurchaseRow({ purchase }: { purchase: Purchase }) {
  return (
    <li className="flex flex-col gap-3 px-4 py-4 sm:flex-row sm:items-center sm:justify-between">
      <div className="min-w-0">
        <div className="flex flex-wrap items-center gap-2">
          <p className="text-sm font-medium text-white">{purchase.packageName}</p>
          <PurchaseStatusBadge status={purchase.status} />
        </div>
        <p className="mt-0.5 text-xs text-px-mist">
          {new Date(purchase.createdAt).toLocaleString()}
          {purchase.dodoOrderId ? ` · Order ${purchase.dodoOrderId}` : ""}
        </p>
        {purchase.status === "pending" ? (
          <p className="mt-1 text-xs text-amber-300">
            Payment is still being confirmed. Credits are added only after it
            succeeds.
          </p>
        ) : null}
        {purchase.status === "failed" ? (
          <p className="mt-1 text-xs text-destructive">
            This payment did not complete. No credits were added.
          </p>
        ) : null}
      </div>
      <div className="flex shrink-0 flex-col items-start gap-1 sm:items-end">
        <p className="font-display text-base font-semibold tabular-nums text-white">
          {formatPrice(purchase.amountPaise)}
        </p>
        {purchase.invoiceUrl ? (
          <a
            href={purchase.invoiceUrl}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1 text-xs text-px-pink underline-offset-4 hover:underline"
          >
            View invoice
            <ExternalLink className="h-3 w-3" aria-hidden="true" />
          </a>
        ) : null}
      </div>
    </li>
  );
}

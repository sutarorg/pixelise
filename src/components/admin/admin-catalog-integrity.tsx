"use client";

/**
 * Catalog integrity status for the 50-creator roster. Computed from the
 * database (`/creators/catalog-integrity`) — never hardcoded. Shows expected
 * vs actual total and per-category counts, so an admin can immediately see if
 * the roster drifted from the contractual 50 (10 categories × 5).
 */

import { ShieldCheck, ShieldAlert } from "lucide-react";
import { useResource } from "@/lib/admin/use-resource";
import type { CatalogIntegrity } from "@/lib/admin/models";

export function CatalogIntegrityBar({
  state,
}: {
  state: ReturnType<typeof useResource<CatalogIntegrity>>;
}) {
  if (state.status === "loading") {
    return (
      <div className="mb-5 rounded-xl border border-px-plum-700/10 bg-white p-4">
        <div className="animate-pulse h-6 w-48 rounded bg-px-plum-700/10" aria-hidden="true" />
      </div>
    );
  }
  if (state.status === "error") {
    return (
      <div className="mb-5 rounded-xl border border-destructive/30 bg-destructive/5 p-4">
        <p className="text-sm text-destructive">
          Can’t verify catalog integrity — {state.error.userMessage}
        </p>
      </div>
    );
  }

  const { expected, actual, perCategory } = state.data;
  const ok = actual === expected && perCategory.every((c) => c.actual === c.expected);

  return (
    <div
      className={
        "mb-5 rounded-xl border p-4 " +
        (ok
          ? "border-emerald-500/30 bg-emerald-500/5"
          : "border-amber-500/30 bg-amber-500/5")
      }
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          {ok ? (
            <ShieldCheck className="h-5 w-5 text-emerald-600" aria-hidden="true" />
          ) : (
            <ShieldAlert className="h-5 w-5 text-amber-600" aria-hidden="true" />
          )}
          <div>
            <p className="font-display text-sm font-semibold text-px-ink">
              Catalog integrity: {ok ? "Intact" : "Drift detected"}
            </p>
            <p className="text-xs text-px-mist">
              Expected {expected} creators · actual{" "}
              <span className={ok ? "font-medium text-px-ink" : "font-medium text-amber-600"}>
                {actual}
              </span>
              {ok ? " · 10 categories × 5" : " — review the per-category counts"}
            </p>
          </div>
        </div>
      </div>

      {!ok ? (
        <div className="mt-3 grid gap-1.5 sm:grid-cols-2">
          {perCategory.map((c) => (
            <div
              key={c.slug}
              className={
                "flex items-center justify-between rounded-md px-2.5 py-1 text-xs " +
                (c.actual === c.expected
                  ? "bg-px-plum-700/5"
                  : "bg-amber-500/10")
              }
            >
              <span className="text-px-ink">{c.label}</span>
              <span
                className={
                  c.actual === c.expected ? "text-px-mist" : "font-semibold text-amber-700"
                }
              >
                {c.actual} / {c.expected}
              </span>
            </div>
          ))}
        </div>
      ) : null}
    </div>
  );
}

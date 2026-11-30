"use client";

/**
 * Metric cards for the admin overview. Each card shows a label, a value (or an
 * honest "No data yet" / loading / error state) and an optional hint. Values
 * are always the real backend numbers — never invented. Optional metrics
 * (provider cost, storage) show "Not available" when the backend reports null.
 */

import type { ReactNode } from "react";
import { AdminSkeleton } from "./admin-states";

export function MetricCard({
  label,
  value,
  hint,
  icon,
  tone = "neutral",
  loading,
}: {
  label: string;
  value: ReactNode;
  hint?: string;
  icon?: ReactNode;
  tone?: "neutral" | "success" | "warning" | "danger" | "accent";
  loading?: boolean;
}) {
  const toneClass: Record<string, string> = {
    neutral: "text-px-ink",
    success: "text-emerald-600",
    warning: "text-amber-600",
    danger: "text-destructive",
    accent: "text-px-magenta",
  };
  return (
    <div className="rounded-xl border border-px-plum-700/10 bg-white p-4">
      <div className="flex items-center justify-between">
        <span className="text-xs font-medium uppercase tracking-wide text-px-mist">
          {label}
        </span>
        {icon ? (
          <span className="text-px-mist">{icon}</span>
        ) : null}
      </div>
      <p
        className={`mt-2 font-display text-2xl font-semibold tabular-nums ${
          loading ? "text-px-mist" : toneClass[tone]
        }`}
      >
        {loading ? <AdminSkeleton className="inline-block h-7 w-16" /> : value}
      </p>
      {hint ? (
        <p className="mt-1 text-xs text-px-mist">{hint}</p>
      ) : null}
    </div>
  );
}

/** Renders a metric value that may be null (backend has no data). */
export function MetricValue({ value, suffix }: { value: number | null; suffix?: string }) {
  if (value === null || value === undefined) {
    return <span className="text-base font-normal text-px-mist">No data yet</span>;
  }
  return (
    <span>
      {formatMetric(value)}
      {suffix ? <span className="ml-0.5 text-sm text-px-mist">{suffix}</span> : null}
    </span>
  );
}

function formatMetric(value: number): string {
  if (Math.abs(value) >= 1_000_000_000) {
    return `${(value / 1_000_000_000).toFixed(1)}B`;
  }
  if (Math.abs(value) >= 1_000_000) {
    return `${(value / 1_000_000).toFixed(1)}M`;
  }
  if (Math.abs(value) >= 10_000) {
    return `${(value / 1_000).toFixed(0)}K`;
  }
  return value.toLocaleString("en-IN");
}

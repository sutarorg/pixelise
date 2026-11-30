"use client";

/**
 * Admin overview. Metric cards, a generation-trend chart, recent activity and
 * urgent alerts. **Every value is a real backend number** — while the backend
 * is pending (Prompt 5) each surface shows an honest loading / error / "no
 * data yet" state. No fake revenue, user counts, video counts or charts.
 */

import { useState } from "react";
import Link from "next/link";
import {
  Users,
  Receipt,
  Film,
  CheckCircle2,
  XCircle,
  Clock,
  AlertTriangle,
  Coins,
  HardDrive,
  Mail,
  Activity,
  ArrowUpRight,
} from "lucide-react";
import { useResource } from "@/lib/admin/use-resource";
import { adminClient } from "@/lib/admin/client";
import { AdminPageHeader } from "@/components/admin/admin-page-header";
import {
  AdminLoading,
  AdminErrorState,
  AdminEmptyState,
} from "@/components/admin/admin-states";
import { MetricCard, MetricValue } from "@/components/admin/admin-metrics";
import {
  AdminChartCard,
  GenerationTrendChart,
} from "@/components/admin/admin-charts";
import { formatPrice } from "@/config/packages";

const RANGE_OPTIONS = [
  { value: "7d", label: "7 days" },
  { value: "30d", label: "30 days" },
  { value: "90d", label: "90 days" },
];

export default function AdminOverviewPage() {
  const [range, setRange] = useState("7d");
  const overview = useResource(() => adminClient.overview(), []);
  const trend = useResource(
    () => adminClient.generationsTrend(range),
    [range],
  );

  return (
    <div className="mx-auto w-full max-w-7xl">
      <AdminPageHeader
        title="Overview"
        description="Operations at a glance. All values come from the backend — no sample data."
      />

      <OverviewMetrics state={overview} />

      <div className="mt-6 grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <AdminChartCard
            title="Generation trend"
            description="Daily video generation success and failure counts."
          >
            <div className="mb-3 flex items-center justify-between">
              <span className="text-xs font-medium text-px-mist">
                {RANGE_OPTIONS.find((r) => r.value === range)?.label}
              </span>
              <div className="flex items-center gap-1">
                {RANGE_OPTIONS.map((option) => (
                  <button
                    key={option.value}
                    type="button"
                    onClick={() => setRange(option.value)}
                    aria-pressed={range === option.value}
                    className={
                      "rounded-md px-2 py-1 text-xs font-medium transition-colors " +
                      (range === option.value
                        ? "bg-px-plum-700/10 text-px-ink"
                        : "text-px-mist hover:bg-px-plum-700/5 hover:text-px-ink")
                    }
                  >
                    {option.label}
                  </button>
                ))}
              </div>
            </div>
            {trend.status === "loading" ? (
              <div className="flex h-48 items-center justify-center">
                <AdminLoading label="Loading trend…" lines={1} />
              </div>
            ) : trend.status === "error" ? (
              <AdminErrorState
                title="Can’t load the trend"
                message={trend.error.userMessage}
                onRetry={trend.reload}
              />
            ) : (
              <GenerationTrendChart points={trend.data.points} range={range} />
            )}
          </AdminChartCard>
        </div>

        <div className="space-y-6">
          <AlertsPanel state={overview} />
          <RecentActivityPanel state={overview} />
        </div>
      </div>
    </div>
  );
}

function OverviewMetrics({
  state,
}: {
  state: ReturnType<typeof useResource<Awaited<ReturnType<typeof adminClient.overview>>>>;
}) {
  if (state.status === "loading") {
    return (
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
        {Array.from({ length: 8 }).map((_, i) => (
          <MetricCard key={i} label="Loading" value="" loading />
        ))}
      </div>
    );
  }
  if (state.status === "error") {
    return (
      <AdminErrorState
        title="Can’t load overview metrics"
        message={state.error.userMessage}
        onRetry={state.reload}
      />
    );
  }

  const m = state.data.metrics;
  return (
    <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
      <MetricCard
        label="Registered users"
        icon={<Users className="h-4 w-4" aria-hidden="true" />}
        value={<MetricValue value={m.registeredUsers} />}
      />
      <MetricCard
        label="Purchases"
        icon={<Receipt className="h-4 w-4" aria-hidden="true" />}
        value={<MetricValue value={m.purchases} />}
      />
      <MetricCard
        label="Revenue"
        icon={<Receipt className="h-4 w-4" aria-hidden="true" />}
        tone="success"
        value={
          m.revenuePaise === null ? (
            <MetricValue value={null} />
          ) : (
            formatPrice(m.revenuePaise)
          )
        }
        hint="From verified payments only."
      />
      <MetricCard
        label="Generated videos"
        icon={<Film className="h-4 w-4" aria-hidden="true" />}
        value={<MetricValue value={m.generatedVideos} />}
      />
      <MetricCard
        label="Generations succeeded"
        icon={<CheckCircle2 className="h-4 w-4" aria-hidden="true" />}
        tone="success"
        value={<MetricValue value={m.generationSucceeded} />}
      />
      <MetricCard
        label="Generations failed"
        icon={<XCircle className="h-4 w-4" aria-hidden="true" />}
        tone="danger"
        value={<MetricValue value={m.generationFailed} />}
      />
      <MetricCard
        label="Avg. generation time"
        icon={<Clock className="h-4 w-4" aria-hidden="true" />}
        value={
          m.averageGenerationSeconds === null ? (
            <MetricValue value={null} />
          ) : (
            <span>
              {m.averageGenerationSeconds.toFixed(0)}s
            </span>
          )
        }
        hint="Only when measured."
      />
      <MetricCard
        label="Unresolved jobs"
        icon={<Activity className="h-4 w-4" aria-hidden="true" />}
        tone="warning"
        value={<MetricValue value={m.unresolvedJobs} />}
        hint="Queued, processing or needing review."
      />
      <MetricCard
        label="Outstanding reservations"
        icon={<Coins className="h-4 w-4" aria-hidden="true" />}
        tone="warning"
        value={<MetricValue value={m.outstandingReservations} />}
        hint="Credit holds not yet settled."
      />
      <MetricCard
        label="xAI cost"
        icon={<Activity className="h-4 w-4" aria-hidden="true" />}
        value={
          m.xaiCostPaise === null ? (
            <MetricValue value={null} />
          ) : (
            formatPrice(m.xaiCostPaise)
          )
        }
        hint="Only if provider cost is accessible."
      />
      <MetricCard
        label="R2 storage"
        icon={<HardDrive className="h-4 w-4" aria-hidden="true" />}
        value={
          m.r2StorageBytes === null ? (
            <MetricValue value={null} />
          ) : (
            <span>{formatBytes(m.r2StorageBytes)}</span>
          )
        }
        hint="Only if measured."
      />
      <MetricCard
        label="Email failures"
        icon={<Mail className="h-4 w-4" aria-hidden="true" />}
        tone="danger"
        value={<MetricValue value={m.emailFailures} />}
      />
    </div>
  );
}

function AlertsPanel({
  state,
}: {
  state: ReturnType<typeof useResource<Awaited<ReturnType<typeof adminClient.overview>>>>;
}) {
  let content: React.ReactNode;
  if (state.status !== "success") {
    content = null;
  } else if (state.data.alerts.length === 0) {
    content = (
      <AdminEmptyState
        title="No active alerts"
        description="Nothing needs attention right now."
      />
    );
  } else {
    content = (
      <ul className="space-y-2">
        {state.data.alerts.map((alert) => (
          <li
            key={alert.id}
            className="flex items-start gap-3 rounded-lg border border-px-plum-700/10 bg-white p-3"
          >
            <AlertTriangle
              className={
                "mt-0.5 h-4 w-4 shrink-0 " +
                (alert.level === "danger"
                  ? "text-destructive"
                  : alert.level === "warning"
                    ? "text-amber-600"
                    : "text-px-magenta")
              }
              aria-hidden="true"
            />
            <div className="min-w-0 flex-1">
              <p className="text-sm font-medium text-px-ink">{alert.title}</p>
              <p className="mt-0.5 text-xs text-px-mist">{alert.detail}</p>
            </div>
            {alert.href ? (
              <Link
                href={alert.href}
                className="shrink-0 text-xs font-medium text-px-magenta hover:underline"
              >
                View
              </Link>
            ) : null}
          </li>
        ))}
      </ul>
    );
  }

  return (
    <section className="rounded-xl border border-px-plum-700/10 bg-white p-5">
      <h2 className="mb-3 font-display text-sm font-semibold text-px-ink">
        Urgent alerts
      </h2>
      {content}
    </section>
  );
}

function RecentActivityPanel({
  state,
}: {
  state: ReturnType<typeof useResource<Awaited<ReturnType<typeof adminClient.overview>>>>;
}) {
  let content: React.ReactNode;
  if (state.status !== "success") {
    content = null;
  } else if (state.data.recentActivity.length === 0) {
    content = (
      <AdminEmptyState
        title="No recent activity"
        description="Recent admin and user actions will appear here."
      />
    );
  } else {
    content = (
      <ul className="space-y-2">
        {state.data.recentActivity.map((activity) => (
          <li
            key={activity.id}
            className="flex items-start gap-3 rounded-lg border border-px-plum-700/8 bg-px-plum-700/3 px-3 py-2.5"
          >
            <Activity className="mt-0.5 h-4 w-4 shrink-0 text-px-magenta" aria-hidden="true" />
            <div className="min-w-0 flex-1">
              <p className="text-sm text-px-ink">
                <span className="font-medium">{activity.actor}</span> —{" "}
                {activity.summary}
              </p>
              <p className="mt-0.5 text-xs text-px-mist">
                {formatRelative(activity.createdAt)} · {activity.type}
              </p>
            </div>
            {activity.href ? (
              <Link
                href={activity.href}
                className="shrink-0 text-px-mist hover:text-px-ink"
                aria-label={`View ${activity.summary}`}
              >
                <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            ) : null}
          </li>
        ))}
      </ul>
    );
  }

  return (
    <section className="rounded-xl border border-px-plum-700/10 bg-white p-5">
      <h2 className="mb-3 font-display text-sm font-semibold text-px-ink">
        Recent activity
      </h2>
      {content}
    </section>
  );
}

function formatBytes(bytes: number): string {
  if (bytes === 0) return "0 B";
  const units = ["B", "KB", "MB", "GB", "TB"];
  const exponent = Math.floor(Math.log(bytes) / Math.log(1024));
  return `${(bytes / Math.pow(1024, exponent)).toFixed(1)} ${units[exponent]}`;
}

function formatRelative(iso: string): string {
  try {
    const then = new Date(iso).getTime();
    const now = Date.now();
    const diff = Math.max(0, now - then);
    const minutes = Math.floor(diff / 60000);
    if (minutes < 1) return "just now";
    if (minutes < 60) return `${minutes}m ago`;
    const hours = Math.floor(minutes / 60);
    if (hours < 24) return `${hours}h ago`;
    return `${Math.floor(hours / 24)}d ago`;
  } catch {
    return iso;
  }
}

"use client";

/**
 * Accessible admin charts. SVG-based (not canvas) so labels are real text,
 * keyboard/screen-reader reachable. Each chart carries `role="img"`, an
 * `aria-labelledby` pointing at its title, a `<desc>`, and a companion data
 * table for the underlying numbers. Empty data renders a truthful "No data
 * yet" state — never an invented series.
 */

import { useId } from "react";
import type { GenerationTrendPoint } from "@/lib/admin/models";

export function AdminChartCard({
  title,
  description,
  children,
  footer,
}: {
  title: string;
  description?: string;
  children: React.ReactNode;
  footer?: React.ReactNode;
}) {
  return (
    <section className="rounded-xl border border-px-plum-700/10 bg-white p-5">
      <header className="mb-4">
        <h2 className="font-display text-sm font-semibold text-px-ink">
          {title}
        </h2>
        {description ? (
          <p className="mt-0.5 text-xs text-px-mist">{description}</p>
        ) : null}
      </header>
      {children}
      {footer ? <div className="mt-4">{footer}</div> : null}
    </section>
  );
}

/** A bar chart of generation success/failure over time. */
export function GenerationTrendChart({
  points,
  range,
}: {
  points: GenerationTrendPoint[];
  range: string;
}) {
  const titleId = useId();
  const descId = useId();

  if (!points || points.length === 0) {
    return (
      <div className="flex h-48 items-center justify-center rounded-lg border border-dashed border-px-plum-700/15 bg-px-plum-700/5">
        <p className="text-sm text-px-mist">
          No generation data for this range yet.
        </p>
      </div>
    );
  }

  const width = 640;
  const height = 220;
  const padding = { top: 16, right: 16, bottom: 28, left: 36 };
  const innerW = width - padding.left - padding.right;
  const innerH = height - padding.top - padding.bottom;

  const max = Math.max(
    1,
    ...points.map((p) => Math.max(p.succeeded, p.failed)),
  );
  // Round the max up to a tidy value.
  const niceMax = Math.ceil(max / 5) * 5 || 5;
  const slot = innerW / points.length;
  const barW = Math.min(28, slot * 0.6);

  const yTicks = [0, niceMax / 2, niceMax];

  return (
    <div>
      <svg
        role="img"
        aria-labelledby={`${titleId} ${descId}`}
        viewBox={`0 0 ${width} ${height}`}
        className="w-full"
        preserveAspectRatio="xMidYMid meet"
      >
        <title id={titleId}>
          Generation trend, {range}: {points.length} days
        </title>
        <desc id={descId}>
          A bar chart showing daily video generation counts over the last {points.length} days.
          Each day has a green bar for succeeded generations and a red bar for failed generations.
        </desc>

        {/* Y axis gridlines + labels */}
        {yTicks.map((tick) => {
          const y = padding.top + innerH - (tick / niceMax) * innerH;
          return (
            <g key={tick}>
              <line
                x1={padding.left}
                y1={y}
                x2={width - padding.right}
                y2={y}
                stroke="#2f1437"
                strokeOpacity="0.1"
                strokeDasharray="3 3"
              />
              <text
                x={padding.left - 8}
                y={y + 4}
                textAnchor="end"
                className="fill-px-mist"
                style={{ fontSize: 10 }}
              >
                {tick}
              </text>
            </g>
          );
        })}

        {/* Bars */}
        {points.map((point, index) => {
          const x = padding.left + index * slot + (slot - barW * 2 - 4) / 2;
          const succeededH = (point.succeeded / niceMax) * innerH;
          const failedH = (point.failed / niceMax) * innerH;
          const baseY = padding.top + innerH;
          return (
            <g key={point.date}>
              <rect
                x={x}
                y={baseY - succeededH}
                width={barW}
                height={Math.max(0, succeededH)}
                rx={3}
                fill="#16a34a"
                fillOpacity="0.85"
              >
                <title>{`${point.date}: ${point.succeeded} succeeded`}</title>
              </rect>
              <rect
                x={x + barW + 4}
                y={baseY - failedH}
                width={barW}
                height={Math.max(0, failedH)}
                rx={3}
                fill="#dc2626"
                fillOpacity="0.85"
              >
                <title>{`${point.date}: ${point.failed} failed`}</title>
              </rect>
              <text
                x={padding.left + index * slot + slot / 2}
                y={height - 8}
                textAnchor="middle"
                className="fill-px-mist"
                style={{ fontSize: 9 }}
              >
                {formatDay(point.date)}
              </text>
            </g>
          );
        })}
      </svg>

      {/* Legend */}
      <div className="mt-2 flex items-center gap-4 text-xs text-px-mist">
        <span className="inline-flex items-center gap-1.5">
          <span className="size-2.5 rounded-sm bg-emerald-500" aria-hidden="true" />
          Succeeded
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="size-2.5 rounded-sm bg-destructive" aria-hidden="true" />
          Failed
        </span>
      </div>

      {/* Companion data table for assistive technology */}
      <details className="mt-3">
        <summary className="cursor-pointer text-xs font-medium text-px-magenta hover:underline">
          Show data table
        </summary>
        <div className="mt-2 overflow-x-auto rounded-lg border border-px-plum-700/10">
          <table className="w-full text-xs">
            <thead className="bg-px-plum-700/5 text-px-mist">
              <tr>
                <th className="px-3 py-1.5 text-left font-semibold">Date</th>
                <th className="px-3 py-1.5 text-right font-semibold">Succeeded</th>
                <th className="px-3 py-1.5 text-right font-semibold">Failed</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-px-plum-700/8">
              {points.map((point) => (
                <tr key={point.date}>
                  <td className="px-3 py-1.5 text-px-ink">{point.date}</td>
                  <td className="px-3 py-1.5 text-right text-px-ink">
                    {point.succeeded}
                  </td>
                  <td className="px-3 py-1.5 text-right text-px-ink">
                    {point.failed}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </details>
    </div>
  );
}

function formatDay(iso: string): string {
  try {
    const d = new Date(iso);
    return d.toLocaleDateString("en-IN", { day: "numeric", month: "short" });
  } catch {
    return iso.slice(5);
  }
}

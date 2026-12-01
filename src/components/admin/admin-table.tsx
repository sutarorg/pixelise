"use client";

/**
 * Compact admin table primitives. White cards, subtle separators, dark
 * plum-ink text — dense but not cramped. Column headers can be sortable with
 * a clear ▲▼ indicator and proper `aria-sort` for assistive technology.
 */

import { useId, type ReactNode } from "react";
import { ChevronDown, ChevronUp, ChevronsUpDown } from "lucide-react";
import { cn } from "@/lib/utils";

export function AdminTable({
  children,
  className,
  ariaLabel,
}: {
  children: ReactNode;
  className?: string;
  ariaLabel?: string;
}) {
  const labelId = useId();
  return (
    <div
      className={cn(
        "overflow-x-auto rounded-xl border border-px-plum-700/10 bg-white",
        className,
      )}
    >
      <table
        aria-label={ariaLabel}
        className="w-full border-collapse text-sm"
      >
        <caption id={labelId} className="sr-only">
          {ariaLabel ?? "Data table"}
        </caption>
        {children}
      </table>
    </div>
  );
}

export function AdminTableHead({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <thead
      className={cn(
        "border-b border-px-plum-700/10 bg-px-plum-700/5 text-left text-xs font-semibold uppercase tracking-wide text-px-mist",
        className,
      )}
    >
      {children}
    </thead>
  );
}

export function AdminTableBody({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <tbody
      className={cn(
        "divide-y divide-px-plum-700/8 align-top",
        className,
      )}
    >
      {children}
    </tbody>
  );
}

export function AdminTableRow({
  children,
  className,
  onClick,
  href,
}: {
  children: ReactNode;
  className?: string;
  onClick?: () => void;
  href?: string;
}) {
  const Tag = href ? "a" : "tr";
  return (
    <Tag
      href={href}
      onClick={onClick}
      className={cn(
        "group block border-0 px-4 py-3 text-px-ink transition-colors",
        href
          ? "hover:bg-px-plum-700/5"
          : "hover:bg-px-plum-700/5",
        className,
      )}
    >
      {children}
    </Tag>
  );
}

export function AdminTableCell({
  children,
  className,
  header,
  colSpan,
}: {
  children: ReactNode;
  className?: string;
  header?: boolean;
  colSpan?: number;
}) {
  return (
    <td
      colSpan={colSpan}
      className={cn(
        "px-4 py-3 text-sm",
        header && "font-semibold",
        className,
      )}
    >
      {children}
    </td>
  );
}

export type SortOrder = "asc" | "desc";

/** A sortable column header. Clicking toggles asc/desc with an indicator. */
export function SortHeader({
  label,
  field,
  sort,
  order,
  onSort,
  align = "left",
  className,
}: {
  label: string;
  field: string;
  sort?: string;
  order?: SortOrder;
  onSort: (field: string) => void;
  align?: "left" | "right" | "center";
  className?: string;
}) {
  const isActive = sort === field;
  const isAsc = isActive && order === "asc";
  const isDesc = isActive && order === "desc";
  const alignClass =
    align === "right" ? "text-right" : align === "center" ? "text-center" : "text-left";

  return (
    <th
      aria-sort={
        isAsc ? "ascending" : isDesc ? "descending" : "none"
      }
      className={cn("px-4 py-2.5", alignClass, className)}
    >
      <button
        type="button"
        onClick={() => onSort(field)}
        className={cn(
          "inline-flex items-center gap-1 font-semibold uppercase tracking-wide text-px-mist transition-colors hover:text-px-ink",
          align === "right" && "flex-row-reverse",
          isActive && "text-px-ink",
        )}
      >
        {label}
        <span className="inline-flex h-3 w-3 items-center justify-center">
          {isAsc ? (
            <ChevronUp className="h-3.5 w-3.5 text-px-magenta" aria-hidden="true" />
          ) : isDesc ? (
            <ChevronDown className="h-3.5 w-3.5 text-px-magenta" aria-hidden="true" />
          ) : (
            <ChevronsUpDown className="h-3.5 w-3.5 text-px-mist/60" aria-hidden="true" />
          )}
        </span>
      </button>
    </th>
  );
}

export function AdminTableTh({
  children,
  className,
  align = "left",
}: {
  children: ReactNode;
  className?: string;
  align?: "left" | "right" | "center";
}) {
  const alignClass =
    align === "right" ? "text-right" : align === "center" ? "text-center" : "text-left";
  return (
    <th className={cn("px-4 py-2.5", alignClass, className)}>{children}</th>
  );
}

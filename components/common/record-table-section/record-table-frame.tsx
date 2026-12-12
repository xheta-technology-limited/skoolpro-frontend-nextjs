import type { ReactNode } from "react";

import { cn } from "@/lib/utils";

/**
 * The lavender frame, white header bar and white rows shared by every record
 * table. `RecordTableSection` is built from these; richer tables (coverage,
 * scope, syllabi, curricula) reuse them so all tables read the same.
 */

const DEFAULT_HEADER_COLUMNS =
  "grid h-8.5 items-center rounded-t-2xl border border-grays-borders bg-white px-4";

/** Lavender container. */
export function RecordTableFrame({
  className,
  children,
}: {
  className?: string;
  children: ReactNode;
}) {
  return (
    <div
      className={cn(
        "w-full rounded-2xl border border-primary-100 bg-primary-bg p-2",
        className
      )}
    >
      {children}
    </div>
  );
}

/** White header bar with one label per column. */
export function RecordTableHeader({
  columns,
  gridTemplate,
  className,
}: {
  columns: string[];
  /** CSS `grid-template-columns`; defaults to equal fractions. */
  gridTemplate?: string;
  className?: string;
}) {
  return (
    <div
      className={cn(DEFAULT_HEADER_COLUMNS, className)}
      style={{
        gridTemplateColumns:
          gridTemplate ?? `repeat(${columns.length}, minmax(0, 1fr))`,
      }}
    >
      {columns.map((column, index) => (
        <span
          key={`${column}-${index}`}
          className="min-w-0 truncate pr-2 text-[12px] font-medium leading-[1.2] text-neutrals-700"
        >
          {column}
        </span>
      ))}
    </div>
  );
}

/**
 * One white row.
 *
 * - `fixed`: the 50px single-line row used by `RecordTableSection`.
 * - `grow`: grows with its content, top-aligned, for multi-line cells.
 * - `section`: a full-width band for a group/parent heading.
 */
export function RecordTableRow({
  children,
  gridTemplate,
  isLast = false,
  variant = "fixed",
  className,
}: {
  children: ReactNode;
  gridTemplate?: string;
  isLast?: boolean;
  variant?: "fixed" | "grow" | "section";
  className?: string;
}) {
  return (
    <div
      className={cn(
        "mt-1 bg-white px-4",
        variant === "fixed" && "grid h-12.5 items-center",
        variant === "grow" && "grid min-h-12.5 items-start py-2.5",
        variant === "section" && "flex min-h-9 items-center",
        isLast ? "rounded-b-2xl" : "border-b border-neutrals-100",
        className
      )}
      style={gridTemplate ? { gridTemplateColumns: gridTemplate } : undefined}
    >
      {children}
    </div>
  );
}

/** The white band shown instead of rows when a table has nothing to list. */
export function RecordTableEmpty({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "mt-1 flex items-center rounded-b-2xl bg-white px-4",
        className
      )}
    >
      {children}
    </div>
  );
}

"use client";
import { cn } from "@/lib/utils";

export type CycleBarRow = {
  id: string;
  label: string;
  /** The whole bar, in days. */
  length: number;
  /** Days filled from the start. */
  filled: number;
  /** Still running, so its end is left open. */
  open?: boolean;
};

/** Repeating stretches of days as rows, so their lengths can be compared. */
export function CycleBars({
  rows,
  label,
  filledLabel = "marked",
  color = "var(--destructive)",
  className,
}: {
  rows: CycleBarRow[];
  label: string;
  /** What the filled part means, for screen readers. */
  filledLabel?: string;
  /** Any CSS color. */
  color?: string;
  className?: string;
}) {
  const longest = Math.max(1, ...rows.map((r) => r.length));
  return (
    <ul aria-label={label} className={cn("stagger grid w-full gap-4", className)}>
      {rows.map((row) => (
        <li key={row.id}>
          <div aria-hidden className="mb-1.5 flex justify-between gap-3 text-[13px]">
            <span className="text-muted-foreground">{row.label}</span>
            <span className="font-medium tabular-nums">{row.open ? `Day ${row.length}` : `${row.length} days`}</span>
          </div>
          <span className="sr-only">
            {row.label}: {row.open ? `day ${row.length} so far` : `${row.length} days`}, {row.filled} {filledLabel}
          </span>
          <div
            aria-hidden
            className={cn("h-3 min-w-3 overflow-hidden bg-secondary", row.open ? "rounded-s-full" : "rounded-full")}
            style={{ width: `${(row.length / longest) * 100}%` }}
          >
            <div className="h-full rounded-full" style={{ width: `${Math.min(1, row.filled / (row.length || 1)) * 100}%`, background: color }} />
          </div>
        </li>
      ))}
    </ul>
  );
}

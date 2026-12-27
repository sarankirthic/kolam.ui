"use client";
import { useEffect, useRef } from "react";
import { cn } from "@/lib/utils";

export type GanttTask = {
  id: string;
  label: string;
  /** First and last day, as "2026-01-31". Both are included. */
  start: string;
  end: string;
  /** 0 to 100. */
  progress?: number;
  /** Tasks with the same group share a color. */
  group?: string;
};
const DAY = 864e5;
/** Days are counted in UTC, so a clock change never moves a bar. */
const dayOf = (iso: string) => Math.round(Date.parse(`${iso}T00:00:00Z`) / DAY);
const show = (day: number, options: Intl.DateTimeFormatOptions) =>
  new Date(day * DAY).toLocaleDateString("en-IN", { ...options, timeZone: "UTC" });

/** A schedule: one row for each task, one column for each day. */
export function GanttChart({
  tasks,
  label,
  today,
  dayWidth = 28,
  onTaskClick,
  className,
}: {
  tasks: GanttTask[];
  label: string;
  /** Marks a day with a line, as "2026-01-31". */
  today?: string;
  /** Width of one day in px. */
  dayWidth?: number;
  onTaskClick?: (task: GanttTask) => void;
  className?: string;
}) {
  const scroller = useRef<HTMLDivElement>(null);
  const first = Math.min(...tasks.map((t) => dayOf(t.start))) - 1;
  const last = Math.max(...tasks.map((t) => dayOf(t.end))) + 1;
  const days = tasks.length ? Array.from({ length: last - first + 1 }, (_, i) => first + i) : [];
  const groups = [...new Set(tasks.map((t) => t.group ?? ""))];
  /** Days from this one to the end of its month, or of the chart. */
  const monthLength = (i: number) => {
    const next = days.findIndex((d, j) => j > i && new Date(d * DAY).getUTCDate() === 1);
    return (next < 0 ? days.length : next) - i;
  };
  const now = today ? dayOf(today) - first : -1;
  useEffect(() => {
    // Opens on today, with a few earlier days still in view.
    if (now > 4) scroller.current?.scrollTo({ left: (now - 4) * dayWidth });
  }, [now, dayWidth]);
  if (!tasks.length) return <p className={cn("text-sm text-muted-foreground", className)}>Nothing is scheduled yet.</p>;
  return (
    <div className={cn("flex w-full overflow-hidden rounded-lg bg-card text-sm shadow-raised", className)}>
      <div aria-hidden className="w-36 shrink-0 border-e border-border">
        <div className="h-12 border-b border-border" />
        {tasks.map((t) => (
          <div key={t.id} className="flex h-10 items-center px-4">
            <span className="truncate">{t.label}</span>
          </div>
        ))}
      </div>
      <div ref={scroller} tabIndex={0} role="group" aria-label={label} className="min-w-0 flex-1 overflow-x-auto -outline-offset-2!">
        <div className="relative" style={{ width: days.length * dayWidth }}>
          <div aria-hidden className="relative h-12 border-b border-border text-xs text-muted-foreground">
            {days.map((d, i) => {
              const date = new Date(d * DAY);
              return (
                <span key={d}>
                  {(i === 0 || date.getUTCDate() === 1) && (
                    // As wide as its month, so the name inside can stay in view while you scroll.
                    <span className="absolute top-1.5 flex overflow-x-clip" style={{ insetInlineStart: i * dayWidth, width: monthLength(i) * dayWidth }}>
                      <span className="sticky start-0 px-1.5 font-medium whitespace-nowrap text-foreground">{show(d, { month: "short", year: "numeric" })}</span>
                    </span>
                  )}
                  <span
                    className={cn("absolute bottom-1 text-center tabular-nums", i === now && "font-semibold text-foreground")}
                    style={{ insetInlineStart: i * dayWidth, width: dayWidth }}
                  >
                    {dayWidth >= 20 || date.getUTCDay() === 1 ? date.getUTCDate() : ""}
                  </span>
                </span>
              );
            })}
          </div>
          <div aria-hidden className="absolute inset-x-0 top-12 bottom-0">
            {days.map((d, i) =>
              [0, 6].includes(new Date(d * DAY).getUTCDay()) ? (
                <span key={d} className="absolute inset-y-0 bg-muted/70" style={{ insetInlineStart: i * dayWidth, width: dayWidth }} />
              ) : null,
            )}
            {now >= 0 && now < days.length && (
              <span className="absolute inset-y-0 z-1 w-0.5 -translate-x-1/2 bg-destructive" style={{ insetInlineStart: (now + 0.5) * dayWidth }} />
            )}
          </div>
          <ul className="relative">
            {tasks.map((t, i) => {
              const from = dayOf(t.start),
                length = dayOf(t.end) - from + 1;
              const done = t.progress === undefined ? null : Math.min(100, Math.max(0, t.progress));
              const text = `${t.label}, ${show(from, { day: "numeric", month: "short" })} to ${show(from + length - 1, { day: "numeric", month: "short" })}${done === null ? "" : `, ${done}% done`}`;
              const Bar = onTaskClick ? "button" : "div";
              return (
                <li key={t.id} className="flex h-10 items-center">
                  <Bar
                    {...(onTaskClick ? { type: "button" as const, onClick: () => onTaskClick(t), "aria-label": text } : {})}
                    title={text}
                    className="relative block h-6 origin-left animate-[grow-x_.3s_var(--ease-spring)_backwards] overflow-hidden rounded-sm text-start rtl:origin-right"
                    style={{
                      marginInlineStart: (from - first) * dayWidth + 2,
                      width: Math.max(4, length * dayWidth - 4),
                      animationDelay: `${i * 20}ms`,
                      background: `color-mix(in srgb, var(--chart-${(groups.indexOf(t.group ?? "") % 8) + 1}) 32%, var(--card))`,
                    }}
                  >
                    <span
                      aria-hidden
                      className="absolute inset-y-0 start-0"
                      style={{ width: `${done ?? 100}%`, background: `var(--chart-${(groups.indexOf(t.group ?? "") % 8) + 1})` }}
                    />
                    {!onTaskClick && <span className="sr-only">{text}</span>}
                  </Bar>
                </li>
              );
            })}
          </ul>
        </div>
      </div>
    </div>
  );
}

"use client";
import { useLayoutEffect, useMemo, useRef, useState } from "react";
import { cn } from "@/lib/utils";

const key = (d: Date) =>
  [d.getFullYear(), d.getMonth() + 1, d.getDate()].map((n) => String(n).padStart(2, "0")).join("-");
const CELL = 11;
const GAP = 3;

/** A year of days as small squares. The busier the day, the stronger the color. */
export function ActivityHeatmap({
  counts,
  end,
  weeks = 53,
  weekStartsOn = 1,
  unit = "contribution",
  color = "var(--chart-3)",
  locale,
  className,
}: {
  /** Number for each day, keyed as "2026-01-31". Missing days count as zero. */
  counts: Record<string, number>;
  /** Last day shown. Today by default. */
  end?: Date;
  weeks?: number;
  weekStartsOn?: 0 | 1 | 6;
  /** One of what is being counted. An "s" is added for more. */
  unit?: string;
  color?: string;
  locale?: string;
  className?: string;
}) {
  const [over, setOver] = useState<string | null>(null);
  const scroller = useRef<HTMLDivElement>(null);
  // When there is no room for all of it, start at the newest days.
  useLayoutEffect(() => {
    scroller.current!.scrollLeft = scroller.current!.scrollWidth;
  }, [weeks]);
  const last = key(end ?? new Date());
  const { days, months, total, top } = useMemo(() => {
    const stop = new Date(`${last}T12:00:00`);
    const from = new Date(stop);
    from.setDate(stop.getDate() - ((stop.getDay() - weekStartsOn + 7) % 7) - (weeks - 1) * 7);
    const name = new Intl.DateTimeFormat(locale, { month: "short" });
    const days: { id: string; n: number; x: number; y: number; date: Date }[] = [];
    const months: { x: number; label: string }[] = [];
    for (let i = 0; ; i++) {
      const date = new Date(from.getFullYear(), from.getMonth(), from.getDate() + i, 12);
      if (date > stop) break;
      const x = Math.floor(i / 7);
      if (date.getDate() === 1 && x < weeks - 1) months.push({ x: i % 7 ? x + 1 : x, label: name.format(date) });
      days.push({ id: key(date), n: counts[key(date)] ?? 0, x, y: i % 7, date });
    }
    return { days, months, total: days.reduce((s, d) => s + d.n, 0), top: Math.max(1, ...days.map((d) => d.n)) };
  }, [counts, last, weeks, weekStartsOn, locale]);
  const say = (n: number) => `${n.toLocaleString(locale)} ${unit}${n === 1 ? "" : "s"}`;
  const strength = (n: number) => (n ? Math.ceil((n / top) * 4) : 0);
  const paint = (level: number) =>
    level ? `color-mix(in srgb, ${color} ${[0, 30, 52, 76, 100][level]}%, var(--card))` : "var(--field)";
  const step = CELL + GAP;
  const day = days.find((d) => d.id === over);
  return (
    <figure className={cn("w-full text-xs text-muted-foreground", className)}>
      <div ref={scroller} className="overflow-x-auto pb-1" dir="ltr">
        <svg
          role="img"
          aria-label={`${say(total)} in ${weeks} weeks. The busiest day had ${say(Math.max(0, ...days.map((d) => d.n)))}.`}
          width={weeks * step - GAP}
          height={7 * step + 15}
          className="block"
          onPointerLeave={() => setOver(null)}
        >
          {months.map((m) => (
            <text key={`${m.x}${m.label}`} x={m.x * step} y={10} fill="currentColor" className="text-[11px]">
              {m.label}
            </text>
          ))}
          {days.map((d) => (
            <rect
              key={d.id}
              x={d.x * step}
              y={d.y * step + 18}
              width={CELL}
              height={CELL}
              rx={3}
              style={{ fill: paint(strength(d.n)) }}
              className={cn("stroke-foreground", over === d.id ? "stroke-[1.5]" : "stroke-0")}
              onPointerEnter={() => setOver(d.id)}
            />
          ))}
        </svg>
      </div>
      <figcaption className="mt-2 flex items-center justify-between gap-4">
        <span>
          {day
            ? `${say(day.n)} on ${day.date.toLocaleDateString(locale, { dateStyle: "medium" })}`
            : `${say(total)} in total`}
        </span>
        <span aria-hidden className="flex items-center gap-1">
          Less
          {[0, 1, 2, 3, 4].map((l) => (
            <span key={l} className="size-2.75 rounded-[3px]" style={{ background: paint(l) }} />
          ))}
          More
        </span>
      </figcaption>
    </figure>
  );
}

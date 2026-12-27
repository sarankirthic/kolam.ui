"use client";
import { useState } from "react";
import { cn } from "@/lib/utils";

export type UptimeDay = { date: string; status: "up" | "degraded" | "down" | "unknown"; note?: string };
const LOOK = {
  up: { name: "No problems", bar: "bg-success", height: "h-full" },
  degraded: { name: "Slow", bar: "bg-(--chart-4)", height: "h-3/4" },
  down: { name: "Down", bar: "bg-destructive", height: "h-1/2" },
  unknown: { name: "No data", bar: "bg-input/60", height: "h-full" },
};

/** How a service has been, one bar a day. Bad days are shorter as well as a different color. */
export function UptimeBars({
  name,
  days,
  className,
}: {
  name: string;
  /** Oldest first. */
  days: UptimeDay[];
  className?: string;
}) {
  const [at, setAt] = useState<number | null>(null);
  const known = days.filter((d) => d.status !== "unknown");
  const good = known.length ? (known.filter((d) => d.status !== "down").length / known.length) * 100 : null;
  const now = days.at(-1)?.status ?? "unknown";
  const day = at === null ? null : days[at];
  const when = (iso: string) => new Date(iso).toLocaleDateString("en-IN", { day: "numeric", month: "short" });
  const move = (key: string) => {
    const step = { ArrowLeft: -1, ArrowRight: 1 }[key];
    if (step) setAt(Math.min(days.length - 1, Math.max(0, (at ?? days.length) + step)));
    return !!step;
  };
  return (
    <section aria-label={name} className={cn("w-full text-sm", className)}>
      <div className="mb-2 flex items-baseline justify-between gap-4">
        <span className="font-medium">{name}</span>
        <span className={cn("text-[13px]", { up: "text-success", degraded: "text-warning", down: "text-destructive", unknown: "text-muted-foreground" }[now])}>
          {LOOK[now].name}
        </span>
      </div>
      <div
        role="img"
        tabIndex={0}
        aria-label={`${name}, last ${days.length} days: ${good === null ? "no data" : `${good.toFixed(1)}% of days without an outage`}. Use the left and right arrows to read each day.`}
        onKeyDown={(e) => move(e.key) && e.preventDefault()}
        onBlur={() => setAt(null)}
        onPointerLeave={() => setAt(null)}
        className="flex h-9 items-end rounded-xs"
      >
        {days.map((d, i) => (
          <span key={d.date} onPointerEnter={() => setAt(i)} className="flex h-full min-w-0 flex-1 items-end px-px">
            <span className={cn("w-full rounded-[2px] transition-opacity duration-150", LOOK[d.status].bar, LOOK[d.status].height, at !== null && at !== i && "opacity-40")} />
          </span>
        ))}
      </div>
      <div role="status" className="mt-1.5 flex h-5 justify-between gap-4 text-[13px] text-muted-foreground">
        {day ? (
          <span className="truncate text-foreground">
            {when(day.date)}: {day.note ?? LOOK[day.status].name}
          </span>
        ) : (
          <>
            <span>{days.length} days ago</span>
            {good !== null && <span className="tabular-nums">{good.toFixed(1)}% of days without an outage</span>}
            <span>Today</span>
          </>
        )}
      </div>
    </section>
  );
}

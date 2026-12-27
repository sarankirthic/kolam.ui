"use client";
import { useMemo, useState } from "react";
import { TbChevronLeft, TbChevronRight } from "react-icons/tb";
import { Button } from "@/components/ui/kolam/button";
import { ToggleGroup } from "@/components/ui/kolam/toggle-group";
import { cn } from "@/lib/utils";

export type CalendarEvent = {
  id: string;
  title: string;
  start: Date;
  end: Date;
  allDay?: boolean;
  color?: string;
};
const HOUR = 48;
const day = (d: Date, n = 0) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);
const same = (a: Date, b: Date) => a.toDateString() === b.toDateString();
/** An event that ends at midnight does not touch the next day. */
const touches = (e: CalendarEvent, d: Date) => e.start < day(d, 1) && (e.end > d || same(e.start, d));

/** Gives events that overlap their own columns, so none is hidden. */
function columns(events: CalendarEvent[]) {
  const out: { event: CalendarEvent; at: number; of: number }[] = [];
  let group: typeof out = [],
    ends: number[] = [];
  const close = () => {
    group.forEach((g) => (g.of = ends.length));
    out.push(...group);
    group = [];
    ends = [];
  };
  for (const event of [...events].sort((a, b) => +a.start - +b.start || +b.end - +a.end)) {
    if (ends.length && ends.every((t) => t <= +event.start)) close();
    let at = ends.findIndex((t) => t <= +event.start);
    if (at < 0) at = ends.length;
    ends[at] = +event.end;
    group.push({ event, at, of: 1 });
  }
  close();
  return out;
}

/** Events by month or by week. Click one to open it, or an empty slot to add one. */
export function EventCalendar({
  events,
  defaultDate,
  defaultView = "month",
  onEventClick,
  onSlotClick,
  weekStartsOn = 1,
  hours = [8, 20],
  locale,
  className,
}: {
  events: CalendarEvent[];
  defaultDate?: Date;
  defaultView?: "month" | "week";
  onEventClick?: (e: CalendarEvent) => void;
  /** Runs with the day, or the hour in the week view. */
  onSlotClick?: (start: Date) => void;
  weekStartsOn?: 0 | 1 | 6;
  /** First and last hour of the week view. It grows if an event falls outside. */
  hours?: [number, number];
  locale?: string;
  className?: string;
}) {
  const [date, setDate] = useState(() => day(defaultDate ?? new Date()));
  const [view, setView] = useState<string>(defaultView);
  const text = useMemo(
    () => ({
      title: new Intl.DateTimeFormat(locale, { month: "long", year: "numeric" }),
      weekday: new Intl.DateTimeFormat(locale, { weekday: "short" }),
      full: new Intl.DateTimeFormat(locale, { dateStyle: "full" }),
      time: new Intl.DateTimeFormat(locale, { timeStyle: "short" }),
      hour: new Intl.DateTimeFormat(locale, { hour: "numeric" }),
    }),
    [locale],
  );
  const week = view === "week";
  const anchor = week ? date : new Date(date.getFullYear(), date.getMonth(), 1);
  const first = day(anchor, -((anchor.getDay() - weekStartsOn + 7) % 7));
  const days = Array.from({ length: week ? 7 : 42 }, (_, i) => day(first, i));
  const move = (n: number) =>
    setDate(week ? day(date, n * 7) : new Date(date.getFullYear(), date.getMonth() + n, 1));
  const color = (e: CalendarEvent) => e.color ?? "var(--chart-1)";
  const spoken = (e: CalendarEvent) =>
    `${e.title}, ${text.full.format(e.start)}${e.allDay ? ", all day" : `, ${text.time.format(e.start)} to ${text.time.format(e.end)}`}`;
  const chip = (e: CalendarEvent) => (
    <button
      key={e.id}
      type="button"
      aria-label={spoken(e)}
      onClick={() => onEventClick?.(e)}
      className="flex w-full items-center gap-1.5 rounded-xs px-1.5 py-0.5 text-start text-xs transition-[filter] duration-200 hover:brightness-110"
      style={{ background: `color-mix(in srgb, ${color(e)} 18%, transparent)` }}
    >
      <span aria-hidden className="h-3 w-0.75 shrink-0 rounded-full" style={{ background: color(e) }} />
      <span className="truncate">{e.title}</span>
    </button>
  );
  const heading = (d: Date) => (
    <span
      className={cn(
        "inline-grid size-6 place-items-center rounded-full text-xs tabular-nums",
        same(d, new Date()) && "bg-primary font-semibold text-primary-foreground",
        !week && d.getMonth() !== date.getMonth() && "text-muted-foreground/60",
      )}
    >
      {d.getDate()}
    </span>
  );

  const timed = events.filter((e) => !e.allDay);
  const inWeek = week ? timed.filter((e) => days.some((d) => touches(e, d))) : [];
  // Something that crosses midnight needs the whole day.
  const crosses = inWeek.some((e) => !same(e.start, e.end));
  const from = crosses ? 0 : Math.min(hours[0], ...inWeek.map((e) => e.start.getHours()));
  const to = crosses ? 24 : Math.max(hours[1], ...inWeek.map((e) => e.end.getHours() + (e.end.getMinutes() ? 1 : 0)));

  return (
    <section aria-label="Calendar" className={cn("w-full overflow-hidden rounded-xl bg-card shadow-raised", className)}>
      <header className="flex flex-wrap items-center gap-1 px-3 py-2.5">
        <h3 aria-live="polite" className="me-auto ps-1.5 font-semibold">
          {text.title.format(week ? days[3] : date)}
        </h3>
        <Button variant="ghost" size="icon-sm" aria-label={`Previous ${view}`} onClick={() => move(-1)}>
          <TbChevronLeft className="rtl:rotate-180" />
        </Button>
        <Button variant="ghost" size="sm" onClick={() => setDate(day(new Date()))}>
          Today
        </Button>
        <Button variant="ghost" size="icon-sm" aria-label={`Next ${view}`} onClick={() => move(1)}>
          <TbChevronRight className="rtl:rotate-180" />
        </Button>
        <ToggleGroup
          label="View"
          value={[view]}
          onValueChange={(v) => v[0] && setView(v[0])}
          options={[
            { value: "month", label: "Month" },
            { value: "week", label: "Week" },
          ]}
        />
      </header>
      <div className="overflow-x-auto border-t border-border">
        {week ? (
          <div key={+first} className="min-w-160 animate-fade">
            <div className="grid grid-cols-[3.5rem_repeat(7,minmax(0,1fr))] border-b border-border text-xs">
              <span />
              {days.map((d) => (
                <div key={+d} className="grid grid-cols-1 content-start justify-items-center gap-1 border-s border-border p-1.5">
                  <span className="text-muted-foreground">{text.weekday.format(d)}</span>
                  {heading(d)}
                  {events.filter((e) => e.allDay && touches(e, d)).map(chip)}
                </div>
              ))}
            </div>
            <div className="grid max-h-110 grid-cols-[3.5rem_repeat(7,minmax(0,1fr))] overflow-y-auto">
              <div className="text-end text-[11px] text-muted-foreground">
                {Array.from({ length: to - from }, (_, i) => (
                  <div key={i} style={{ height: HOUR }} className="pe-2 pt-0.5">
                    {text.hour.format(new Date(2000, 0, 1, from + i))}
                  </div>
                ))}
              </div>
              {days.map((d) => (
                <div key={+d} className="relative border-s border-border">
                  {Array.from({ length: to - from }, (_, i) => {
                    const slot = new Date(d.getFullYear(), d.getMonth(), d.getDate(), from + i);
                    return onSlotClick ? (
                      <button
                        key={i}
                        type="button"
                        tabIndex={-1}
                        aria-label={`Add on ${text.full.format(slot)}, ${text.time.format(slot)}`}
                        onClick={() => onSlotClick(slot)}
                        style={{ height: HOUR }}
                        className="block w-full border-b border-border/60 transition-colors duration-150 hover:bg-muted"
                      />
                    ) : (
                      <div key={i} style={{ height: HOUR }} className="border-b border-border/60" />
                    );
                  })}
                  {columns(inWeek.filter((e) => touches(e, d))).map(({ event: e, at, of }) => {
                    const hour = (t: Date) => (+t - +day(d)) / 36e5;
                    const top = Math.max(from, hour(e.start)),
                      bottom = Math.min(to, Math.max(hour(e.end), top + 0.4));
                    return (
                      <button
                        key={e.id}
                        type="button"
                        aria-label={spoken(e)}
                        onClick={() => onEventClick?.(e)}
                        className="absolute flex flex-col overflow-hidden rounded-sm border-s-3 px-1.5 py-1 text-start text-xs leading-4 transition-[filter] duration-200 hover:z-1 hover:brightness-110"
                        style={{
                          top: (top - from) * HOUR + 1,
                          height: (bottom - top) * HOUR - 2,
                          insetInlineStart: `calc(${(at / of) * 100}% + 1px)`,
                          width: `calc(${100 / of}% - 3px)`,
                          borderColor: color(e),
                          background: `color-mix(in srgb, ${color(e)} 22%, var(--card))`,
                        }}
                      >
                        <span className="w-full shrink-0 truncate font-medium">{e.title}</span>
                        {bottom - top > 0.7 && (
                          <span className="w-full truncate text-muted-foreground">{text.time.format(e.start)}</span>
                        )}
                      </button>
                    );
                  })}
                </div>
              ))}
            </div>
          </div>
        ) : (
          <div key={+first} className="grid min-w-140 animate-fade grid-cols-7">
            {days.slice(0, 7).map((d) => (
              <div key={+d} className="border-b border-border py-1.5 text-center text-xs text-muted-foreground">
                {text.weekday.format(d)}
              </div>
            ))}
            {days.map((d, i) => {
              const list = events.filter((e) => touches(e, d)).sort((a, b) => +!!b.allDay - +!!a.allDay || +a.start - +b.start);
              return (
                <div
                  key={+d}
                  className={cn("grid min-h-24 grid-cols-1 content-start gap-0.5 border-border p-1", i % 7 > 0 && "border-s", i < 35 && "border-b")}
                >
                  {onSlotClick ? (
                    <button
                      type="button"
                      aria-label={`Add on ${text.full.format(d)}`}
                      onClick={() => onSlotClick(d)}
                      className="w-fit rounded-full transition-colors duration-150 hover:bg-accent"
                    >
                      {heading(d)}
                    </button>
                  ) : (
                    heading(d)
                  )}
                  {list.slice(0, list.length > 3 ? 2 : 3).map(chip)}
                  {list.length > 3 && (
                    <button
                      type="button"
                      onClick={() => {
                        setDate(d);
                        setView("week");
                      }}
                      className="rounded-xs px-1.5 text-start text-xs text-muted-foreground hover:text-foreground"
                    >
                      {list.length - 2} more
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}

"use client";
import { type CSSProperties, useEffect, useMemo, useRef, useState } from "react";
import { TbChevronLeft, TbChevronRight } from "react-icons/tb";
import { Button } from "@/components/ui/kolam/button";
import { useControlled } from "@/lib/kolam/utils";
import { cn } from "@/lib/utils";

export type CalendarMark = {
  /** Solid for what happened, outline for an estimate, diamond for a second kind of day. */
  kind?: "solid" | "outline" | "diamond";
  /** Any CSS color. */
  color?: string;
  /** A small dot for days with notes. */
  dot?: boolean;
  /** Read out after the date. */
  label?: string;
};

const pad = (n: number, size = 2) => String(n).padStart(size, "0");
const toISO = (d: Date) => `${pad(d.getFullYear(), 4)}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const fromISO = (s: string) => {
  const [y, m, d] = s.split("-").map(Number);
  return new Date(y, m - 1, d);
};
const addDays = (d: Date, n: number) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);

/** A month of large days that can each carry a mark. Dates are written as 2026-05-31. */
export function CycleCalendar({
  value,
  defaultValue,
  onValueChange,
  marks = {},
  max,
  weekStartsOn = 1,
  locale,
  className,
}: {
  value?: string;
  defaultValue?: string;
  onValueChange?: (date: string) => void;
  marks?: Record<string, CalendarMark>;
  /** Later days can be seen but not chosen. */
  max?: string;
  weekStartsOn?: 0 | 1 | 6;
  locale?: string;
  className?: string;
}) {
  const today = toISO(new Date());
  const [picked, pick] = useControlled(value, defaultValue ?? "", onValueChange);
  const [focus, setFocus] = useState(() => fromISO(picked || today));
  const grid = useRef<HTMLTableElement>(null);
  const moved = useRef(false);
  const text = useMemo(
    () => ({
      full: new Intl.DateTimeFormat(locale, { dateStyle: "full" }),
      month: new Intl.DateTimeFormat(locale, { month: "long", year: "numeric" }),
      long: new Intl.DateTimeFormat(locale, { weekday: "long" }),
      short: new Intl.DateTimeFormat(locale, { weekday: "short" }),
    }),
    [locale],
  );
  useEffect(() => {
    if (moved.current) grid.current?.querySelector<HTMLElement>('[tabindex="0"]')?.focus();
    moved.current = false;
  }, [focus]);
  const page = focus.getFullYear() * 12 + focus.getMonth();
  const last = useRef(page);
  const way = useRef("");
  if (last.current !== page) {
    way.current = page > last.current ? "animate-next" : "animate-prev";
    last.current = page;
  }
  const first = new Date(focus.getFullYear(), focus.getMonth(), 1);
  const start = addDays(first, -((first.getDay() - weekStartsOn + 7) % 7));
  const length = new Date(focus.getFullYear(), focus.getMonth() + 1, 0).getDate();
  const weeks = Math.ceil((((first.getDay() - weekStartsOn + 7) % 7) + length) / 7);
  const month = (n: number) => {
    const end = new Date(focus.getFullYear(), focus.getMonth() + n + 1, 0).getDate();
    return new Date(focus.getFullYear(), focus.getMonth() + n, Math.min(focus.getDate(), end));
  };
  return (
    <div className={cn("w-full max-w-md rounded-xl bg-card p-3 shadow-raised", className)}>
      <div className="mb-1 flex items-center justify-between">
        <Button variant="ghost" size="icon" className="size-11" aria-label="Previous month" onClick={() => setFocus(month(-1))}>
          <TbChevronLeft />
        </Button>
        <span key={page} aria-live="polite" className={cn("text-[15px] font-semibold", way.current && "animate-swap")}>
          {text.month.format(first)}
        </span>
        <Button variant="ghost" size="icon" className="size-11" aria-label="Next month" onClick={() => setFocus(month(1))}>
          <TbChevronRight />
        </Button>
      </div>
      <table
        ref={grid}
        role="grid"
        aria-label={text.month.format(first)}
        className="w-full table-fixed border-collapse"
        onKeyDown={(e) => {
          const step = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 }[e.key];
          const next = step ? addDays(focus, step) : e.key === "PageUp" ? month(-1) : e.key === "PageDown" ? month(1) : null;
          if (!next) return;
          e.preventDefault();
          moved.current = true;
          setFocus(next);
        }}
      >
        <thead>
          <tr>
            {Array.from({ length: 7 }, (_, i) => (
              <th key={i} scope="col" className="h-8 text-xs font-medium text-muted-foreground">
                <abbr className="no-underline" title={text.long.format(addDays(start, i))}>
                  {text.short.format(addDays(start, i)).slice(0, 2)}
                </abbr>
              </th>
            ))}
          </tr>
        </thead>
        <tbody key={page} className={way.current}>
          {Array.from({ length: weeks }, (_, w) => (
            <tr key={w}>
              {Array.from({ length: 7 }, (_, i) => {
                const d = addDays(start, w * 7 + i);
                const iso = toISO(d);
                const mark = marks[iso];
                const off = !!max && iso > max;
                const on = iso === picked;
                return (
                  <td key={i} role="gridcell" aria-selected={on} className="p-0 text-center">
                    <button
                      type="button"
                      tabIndex={iso === toISO(focus) ? 0 : -1}
                      aria-disabled={off || undefined}
                      aria-label={[text.full.format(d), mark?.label].filter(Boolean).join(", ")}
                      aria-current={iso === today ? "date" : undefined}
                      onClick={() => {
                        if (off) return;
                        setFocus(d);
                        pick(iso);
                      }}
                      style={{ "--mark": mark?.color ?? "var(--destructive)" } as CSSProperties}
                      className={cn(
                        "group relative grid h-12 w-full place-items-center rounded-md text-sm tabular-nums transition-[scale] duration-200 ease-spring active:scale-97",
                        d.getMonth() !== first.getMonth() && "opacity-45",
                        off && "cursor-default active:scale-100",
                      )}
                    >
                      <span
                        className={cn(
                          "grid size-9 place-items-center rounded-full",
                          !off && mark?.kind !== "solid" && "group-hover:bg-accent",
                          mark?.kind === "solid" && "bg-(--mark) font-semibold text-background",
                          mark?.kind === "outline" && "border-2 border-dashed border-(--mark)",
                          iso === today && "font-bold underline decoration-2 underline-offset-3",
                          on && "ring-2 ring-foreground ring-offset-2 ring-offset-card",
                        )}
                      >
                        {d.getDate()}
                      </span>
                      {mark?.kind === "diamond" && (
                        <span aria-hidden className="absolute top-0.5 right-1/2 size-2 translate-x-4.5 rotate-45 bg-(--mark)" />
                      )}
                      {mark?.dot && <span aria-hidden className="absolute bottom-0 size-1 rounded-full bg-foreground" />}
                    </button>
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

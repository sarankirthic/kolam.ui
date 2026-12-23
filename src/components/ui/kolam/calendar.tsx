"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import { TbChevronLeft, TbChevronRight } from "react-icons/tb";
import { Button } from "@/components/ui/kolam/button";
import { cn } from "@/lib/utils";

const sameDay = (a?: Date | null, b?: Date | null) => !!a && !!b && a.toDateString() === b.toDateString();
const addDays = (d: Date, n: number) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);
export type DateRange = { from: Date; to?: Date };
/** Single dates by default. With `range`, the first click sets the start and the second sets the end. */
export function Calendar({
  value,
  onValueChange,
  range,
  onRangeChange,
  min,
  max,
  isDisabled,
  weekStartsOn = 1,
  locale,
  className,
}: {
  value?: Date;
  onValueChange?: (d: Date) => void;
  range?: DateRange | true;
  onRangeChange?: (r: DateRange) => void;
  min?: Date;
  max?: Date;
  isDisabled?: (d: Date) => boolean;
  weekStartsOn?: 0 | 1 | 6;
  locale?: string;
  className?: string;
}) {
  const [picked, setPicked] = useState<Date | undefined>(value);
  const [innerSpan, setInnerSpan] = useState<DateRange | undefined>(typeof range === "object" ? range : undefined);
  const span = typeof range === "object" ? range : innerSpan;
  const single = value ?? picked;
  const [focus, setFocus] = useState(() => single ?? span?.from ?? new Date());
  const [hover, setHover] = useState<Date | null>(null);
  const grid = useRef<HTMLTableElement>(null);
  const moved = useRef(false);
  // Building a date formatter is slow, so make each one once.
  const text = useMemo(
    () => ({
      full: new Intl.DateTimeFormat(locale, { dateStyle: "full" }),
      month: new Intl.DateTimeFormat(locale, { month: "long", year: "numeric" }),
      long: new Intl.DateTimeFormat(locale, { weekday: "long" }),
      short: new Intl.DateTimeFormat(locale, { weekday: "short" }),
    }),
    [locale],
  );
  const page = focus.getFullYear() * 12 + focus.getMonth();
  const last = useRef(page);
  const way = useRef("");
  if (last.current !== page) {
    way.current = page > last.current ? "animate-next" : "animate-prev";
    last.current = page;
  }
  const first = new Date(focus.getFullYear(), focus.getMonth(), 1);
  const start = addDays(first, -((first.getDay() - weekStartsOn + 7) % 7));
  const off = (d: Date) => (!!min && d < addDays(min, 0)) || (!!max && d > max) || !!isDisabled?.(d);
  useEffect(() => {
    if (moved.current) grid.current?.querySelector<HTMLElement>('[tabindex="0"]')?.focus();
    moved.current = false;
  }, [focus]);
  const go = (d: Date, keyboard = false) => {
    moved.current = keyboard;
    setFocus(d);
  };
  const month = (n: number) => {
    const last = new Date(focus.getFullYear(), focus.getMonth() + n + 1, 0).getDate();
    return new Date(focus.getFullYear(), focus.getMonth() + n, Math.min(focus.getDate(), last));
  };
  const pick = (d: Date) => {
    if (off(d)) return;
    go(d);
    if (!range) {
      setPicked(d);
      onValueChange?.(d);
      return;
    }
    const next =
      span && !span.to ? (d < span.from ? { from: d, to: span.from } : { from: span.from, to: d }) : { from: d };
    setInnerSpan(next);
    onRangeChange?.(next);
  };
  const end = span?.to ?? (span && hover);
  const [lo, hi] = span && end ? (end < span.from ? [end, span.from] : [span.from, end]) : [span?.from, span?.from];
  return (
    <div className={cn("inline-block rounded-lg bg-card shadow-raised p-4", className)}>
      <div className="mb-2 flex items-center justify-between">
        <Button variant="ghost" size="icon-sm" aria-label="Previous month" onClick={() => go(month(-1))}>
          <TbChevronLeft />
        </Button>
        <span key={page} aria-live="polite" className={cn("text-sm font-semibold", way.current && "animate-swap")}>
          {text.month.format(first)}
        </span>
        <Button variant="ghost" size="icon-sm" aria-label="Next month" onClick={() => go(month(1))}>
          <TbChevronRight />
        </Button>
      </div>
      <table
        ref={grid}
        role="grid"
        className="border-separate border-spacing-y-0.5"
        onPointerLeave={() => setHover(null)}
        onKeyDown={(e) => {
          const step = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 }[e.key];
          const next = step
            ? addDays(focus, step)
            : e.key === "PageUp"
              ? month(-1)
              : e.key === "PageDown"
                ? month(1)
                : null;
          if (next) {
            e.preventDefault();
            go(next, true);
          }
        }}
      >
        <thead>
          <tr>
            {Array.from({ length: 7 }, (_, i) => (
              <th key={i} scope="col" className="size-9 text-xs font-medium text-muted-foreground">
                <abbr className="no-underline" title={text.long.format(addDays(start, i))}>
                  {text.short.format(addDays(start, i)).slice(0, 2)}
                </abbr>
              </th>
            ))}
          </tr>
        </thead>
        <tbody key={page} className={way.current}>
          {Array.from({ length: 6 }, (_, w) => (
            <tr key={w}>
              {Array.from({ length: 7 }, (_, i) => {
                const d = addDays(start, w * 7 + i);
                const edge = range ? sameDay(d, lo) || sameDay(d, hi) : sameDay(d, single);
                const inside = !!range && !!lo && !!hi && d >= addDays(lo, 0) && d <= addDays(hi, 0);
                return (
                  <td
                    key={i}
                    role="gridcell"
                    aria-selected={edge || inside}
                    className={cn(
                      "p-0 transition-colors duration-220",
                      inside && !sameDay(lo, hi) && "bg-secondary",
                      inside && sameDay(d, lo) && "rounded-s-md",
                      inside && sameDay(d, hi) && "rounded-e-md",
                    )}
                  >
                    <button
                      type="button"
                      tabIndex={sameDay(d, focus) ? 0 : -1}
                      aria-disabled={off(d) || undefined}
                      aria-label={text.full.format(d)}
                      aria-current={sameDay(d, new Date()) ? "date" : undefined}
                      onClick={() => pick(d)}
                      onPointerEnter={() => range && setHover(d)}
                      className={cn(
                        "relative size-9 rounded-md text-sm tabular-nums transition-[scale,background-color] duration-200 ease-spring hover:bg-accent active:scale-97",
                        d.getMonth() !== first.getMonth() && "text-muted-foreground/70",
                        sameDay(d, new Date()) &&
                          "font-bold after:absolute after:inset-x-3.5 after:bottom-1 after:h-0.5 after:rounded after:bg-highlight",
                        edge &&
                          "animate-[pop_.20s_var(--ease-spring)] bg-primary text-primary-foreground hover:bg-primary",
                        off(d) && "pointer-events-none text-muted-foreground/50 line-through",
                      )}
                    >
                      {d.getDate()}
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

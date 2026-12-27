"use client";
import { type KeyboardEvent, useRef, useState } from "react";
import { TbChevronLeft, TbChevronRight } from "react-icons/tb";
import { Button } from "@/components/ui/kolam/button";
import { cn } from "@/lib/utils";
import { useControlled } from "@/lib/kolam/utils";

const pad = (year: number, month: number) => `${year}-${String(month + 1).padStart(2, "0")}`;

/** Choose a month and year, for card expiry dates, statements and reports. */
export function MonthPicker({
  value,
  defaultValue = "",
  onValueChange,
  min,
  max,
  locale = "en-IN",
  label = "Month",
  className,
}: {
  /** As "2026-01". */
  value?: string;
  defaultValue?: string;
  onValueChange?: (month: string) => void;
  /** The first and last month allowed, as "2026-01". */
  min?: string;
  max?: string;
  locale?: string;
  label?: string;
  className?: string;
}) {
  const [current, set] = useControlled(value, defaultValue, onValueChange);
  const today = new Date();
  const now = pad(today.getFullYear(), today.getMonth());
  const [view, setView] = useState(() => {
    const [y, m] = (current || now).split("-").map(Number);
    return { year: y, month: m - 1 };
  });
  const [way, setWay] = useState("");
  const box = useRef<HTMLDivElement>(null);
  const allowed = (m: string) => (!min || m >= min) && (!max || m <= max);
  const turn = (by: number) => {
    setWay(by > 0 ? "animate-next" : "animate-prev");
    setView((v) => ({ ...v, year: v.year + by }));
  };
  const keys = (e: KeyboardEvent) => {
    const by = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -3, ArrowDown: 3, PageUp: -12, PageDown: 12 }[e.key];
    if (!by) return;
    e.preventDefault();
    const n = view.year * 12 + view.month + by;
    const next = { year: Math.floor(n / 12), month: n % 12 };
    if (next.year !== view.year) setWay(by > 0 ? "animate-next" : "animate-prev");
    setView(next);
    requestAnimationFrame(() => box.current?.querySelector<HTMLElement>('[tabindex="0"]')?.focus());
  };
  return (
    <div role="group" aria-label={label} className={cn("w-72 rounded-lg bg-card p-3 text-sm shadow-raised", className)}>
      <div className="mb-2 flex items-center justify-between">
        <Button variant="ghost" size="icon-sm" aria-label="Previous year" disabled={!!min && `${view.year - 1}-12` < min} onClick={() => turn(-1)}>
          <TbChevronLeft className="rtl:rotate-180" />
        </Button>
        <span aria-live="polite" className="font-semibold tabular-nums">
          {view.year}
        </span>
        <Button variant="ghost" size="icon-sm" aria-label="Next year" disabled={!!max && `${view.year + 1}-01` > max} onClick={() => turn(1)}>
          <TbChevronRight className="rtl:rotate-180" />
        </Button>
      </div>
      <div key={view.year} ref={box} onKeyDown={keys} className={cn("grid grid-cols-3 gap-1", way)}>
        {Array.from({ length: 12 }, (_, m) => {
          const id = pad(view.year, m),
            date = new Date(view.year, m, 1);
          return (
            <button
              key={m}
              type="button"
              tabIndex={m === view.month ? 0 : -1}
              aria-label={date.toLocaleDateString(locale, { month: "long", year: "numeric" })}
              aria-pressed={id === current}
              aria-disabled={!allowed(id) || undefined}
              onClick={() => {
                setView({ year: view.year, month: m });
                if (allowed(id)) set(id);
              }}
              className={cn(
                "relative h-11 rounded-md font-medium transition-[background-color,color,scale] duration-200 ease-spring hover:bg-muted active:scale-97",
                id === current && "bg-primary text-primary-foreground hover:bg-primary",
                !allowed(id) && "opacity-35",
              )}
            >
              {date.toLocaleDateString(locale, { month: "short" })}
              {id === now && <span aria-hidden className="absolute bottom-1.5 left-1/2 size-1 -translate-x-1/2 rounded-full bg-current opacity-60" />}
            </button>
          );
        })}
      </div>
    </div>
  );
}

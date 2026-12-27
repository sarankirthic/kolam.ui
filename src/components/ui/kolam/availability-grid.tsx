"use client";
import { type CSSProperties, type KeyboardEvent, type PointerEvent, useRef, useState } from "react";
import { cn } from "@/lib/utils";
import { clamp, useControlled } from "@/lib/kolam/utils";

const hourName = (h: number) => `${h % 12 || 12} ${h % 24 < 12 ? "am" : "pm"}`;

/** Paint the hours you are free. Drag across a block to fill or clear it. */
export function AvailabilityGrid({
  value,
  defaultValue = [],
  onValueChange,
  days = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"],
  from = 9,
  to = 18,
  label = "Hours you are free",
  className,
}: {
  /** Free hours, as "Mon-9". */
  value?: string[];
  defaultValue?: string[];
  onValueChange?: (v: string[]) => void;
  days?: string[];
  /** First hour, and the hour it ends at, on a 24-hour clock. */
  from?: number;
  to?: number;
  label?: string;
  className?: string;
}) {
  const [free, set] = useControlled(value, defaultValue, onValueChange);
  const [at, setAt] = useState<[number, number]>([0, 0]);
  const [drag, setDrag] = useState<{ start: [number, number]; end: [number, number]; fill: boolean } | null>(null);
  const grid = useRef<HTMLDivElement>(null);
  const hours = Array.from({ length: Math.max(1, to - from) }, (_, i) => from + i);
  const id = (d: number, h: number) => `${days[d]}-${hours[h]}`;
  const inside = (d: number, h: number) =>
    !!drag &&
    d >= Math.min(drag.start[0], drag.end[0]) &&
    d <= Math.max(drag.start[0], drag.end[0]) &&
    h >= Math.min(drag.start[1], drag.end[1]) &&
    h <= Math.max(drag.start[1], drag.end[1]);
  const cellAt = (e: PointerEvent): [number, number] | null => {
    const found = document.elementFromPoint(e.clientX, e.clientY)?.closest<HTMLElement>("[data-cell]");
    return found && grid.current?.contains(found) ? (found.dataset.cell!.split(",").map(Number) as [number, number]) : null;
  };
  const finish = () => {
    if (!drag) return;
    const block = days.flatMap((_, d) => hours.flatMap((_, h) => (inside(d, h) ? [id(d, h)] : [])));
    set(drag.fill ? [...new Set([...free, ...block])] : free.filter((v) => !block.includes(v)));
    setDrag(null);
  };
  const keys = (e: KeyboardEvent) => {
    const [d, h] = at;
    const next = ({ ArrowLeft: [d - 1, h], ArrowRight: [d + 1, h], ArrowUp: [d, h - 1], ArrowDown: [d, h + 1] } as Record<string, [number, number]>)[e.key];
    if (next) {
      e.preventDefault();
      const to: [number, number] = [clamp(next[0], 0, days.length - 1), clamp(next[1], 0, hours.length - 1)];
      setAt(to);
      grid.current?.querySelector<HTMLElement>(`[data-cell="${to}"]`)?.focus();
    } else if (e.key === " " || e.key === "Enter") {
      e.preventDefault();
      set(free.includes(id(d, h)) ? free.filter((v) => v !== id(d, h)) : [...free, id(d, h)]);
    }
  };
  return (
    <div className={cn("w-full text-[13px] select-none", className)}>
      <div
        ref={grid}
        role="grid"
        aria-label={label}
        aria-multiselectable
        onKeyDown={keys}
        onPointerDown={(e) => {
          const cell = cellAt(e);
          if (!cell || e.button) return;
          e.currentTarget.setPointerCapture(e.pointerId);
          setAt(cell);
          setDrag({ start: cell, end: cell, fill: !free.includes(id(...cell)) });
        }}
        onPointerMove={(e) => {
          const cell = drag && cellAt(e);
          if (cell && String(cell) !== String(drag.end)) setDrag({ ...drag, end: cell });
        }}
        onPointerUp={finish}
        onPointerCancel={() => setDrag(null)}
        className="grid touch-none gap-1"
      >
        <div role="row" className="grid grid-cols-[3.25rem_repeat(var(--days),1fr)] gap-1" style={{ "--days": days.length } as CSSProperties}>
          <span role="columnheader">
            <span className="sr-only">Hour</span>
          </span>
          {days.map((d) => (
            <span key={d} role="columnheader" className="pb-1 text-center font-medium">
              {d}
            </span>
          ))}
        </div>
        {hours.map((hour, h) => (
          <div key={hour} role="row" className="grid grid-cols-[3.25rem_repeat(var(--days),1fr)] gap-1" style={{ "--days": days.length } as CSSProperties}>
            <span role="rowheader" className="self-center pe-2 text-end text-xs whitespace-nowrap text-muted-foreground">
              {hourName(hour)}
            </span>
            {days.map((day, d) => {
              const on = inside(d, h) ? drag!.fill : free.includes(id(d, h));
              return (
                <span
                  key={day}
                  role="gridcell"
                  data-cell={`${d},${h}`}
                  tabIndex={at[0] === d && at[1] === h ? 0 : -1}
                  aria-selected={on}
                  aria-label={`${day} ${hourName(hour)}`}
                  className={cn("h-7 cursor-pointer rounded-xs transition-colors duration-150", on ? "bg-success/75" : "bg-field hover:bg-accent")}
                />
              );
            })}
          </div>
        ))}
      </div>
      <p role="status" className="mt-3 text-muted-foreground">
        {free.length ? `${free.length} ${free.length === 1 ? "hour" : "hours"} a week` : "Drag to mark the hours you are free"}
      </p>
    </div>
  );
}

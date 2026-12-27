"use client";
import { useEffect, useRef } from "react";
import { motionOff } from "@/lib/kolam/motion";
import { cn } from "@/lib/utils";
import { clamp, useControlled } from "@/lib/kolam/utils";

const TALL = 38;

function Wheel({ label, options, value, onChange }: { label: string; options: string[]; value: string; onChange: (v: string) => void }) {
  const box = useRef<HTMLDivElement>(null);
  const timer = useRef(0);
  const at = Math.max(0, options.indexOf(value));
  const latest = useRef(at);
  latest.current = at;
  const to = (i: number, smooth = true) => box.current?.scrollTo({ top: i * TALL, behavior: smooth && !motionOff() ? "smooth" : "instant" });
  // Follows a value set from outside, but never fights a scroll that is under way.
  useEffect(() => {
    if (box.current && Math.round(box.current.scrollTop / TALL) !== at) to(at, false);
  }, [at, options.length]);
  useEffect(() => () => window.clearTimeout(timer.current), []);
  return (
    <div
      ref={box}
      role="spinbutton"
      tabIndex={0}
      aria-label={label}
      aria-valuenow={at + 1}
      aria-valuemin={1}
      aria-valuemax={options.length}
      aria-valuetext={options[at]}
      onScroll={() => {
        window.clearTimeout(timer.current);
        timer.current = window.setTimeout(() => {
          const i = clamp(Math.round(box.current!.scrollTop / TALL), 0, options.length - 1);
          if (i !== latest.current) onChange(options[i]);
        }, 90);
      }}
      onKeyDown={(e) => {
        const next = { ArrowDown: at + 1, ArrowUp: at - 1, PageDown: at + 5, PageUp: at - 5, Home: 0, End: options.length - 1 }[e.key];
        if (next === undefined) return;
        e.preventDefault();
        const i = clamp(next, 0, options.length - 1);
        onChange(options[i]);
        to(i, false);
      }}
      className="relative h-full min-w-16 flex-1 snap-y snap-mandatory overflow-y-auto overscroll-contain rounded-md -outline-offset-2! [scrollbar-width:none]"
      style={{ paddingBlock: TALL * 2 }}
    >
      {options.map((o, i) => (
        <div
          key={o}
          aria-hidden
          onClick={() => to(i)}
          className={cn("flex cursor-pointer snap-center items-center justify-center text-lg tabular-nums transition-[opacity,scale] duration-200", i === at ? "font-medium" : "scale-90 opacity-40")}
          style={{ height: TALL }}
        >
          {o}
        </div>
      ))}
    </div>
  );
}

/** Columns that spin to a value, like the ones on a phone. Good for times, dates and sizes. */
export function WheelPicker({
  columns,
  value,
  defaultValue,
  onValueChange,
  label,
  className,
}: {
  columns: { label: string; options: string[] }[];
  /** One value for each column. */
  value?: string[];
  defaultValue?: string[];
  onValueChange?: (v: string[]) => void;
  label: string;
  className?: string;
}) {
  const [current, set] = useControlled(value, defaultValue ?? columns.map((c) => c.options[0]), onValueChange);
  return (
    <div role="group" aria-label={label} className={cn("relative isolate flex w-full max-w-xs gap-1 rounded-xl bg-card px-3 shadow-raised", className)} style={{ height: TALL * 5 }}>
      <span aria-hidden className="absolute inset-x-3 top-1/2 -z-1 -translate-y-1/2 rounded-md bg-secondary" style={{ height: TALL }} />
      {columns.map((c, i) => (
        <Wheel key={c.label} label={c.label} options={c.options} value={current[i]} onChange={(v) => set(columns.map((_, j) => (j === i ? v : current[j])))} />
      ))}
      <span aria-hidden className="pointer-events-none absolute inset-x-0 top-0 h-14 rounded-t-xl bg-linear-to-b from-card to-transparent" />
      <span aria-hidden className="pointer-events-none absolute inset-x-0 bottom-0 h-14 rounded-b-xl bg-linear-to-t from-card to-transparent" />
    </div>
  );
}

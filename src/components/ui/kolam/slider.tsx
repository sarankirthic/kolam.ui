"use client";
import { type KeyboardEvent, useRef, useState } from "react";
import { cn } from "@/lib/utils";
import { clamp, useControlled } from "@/lib/kolam/utils";

/** One value, or an array for a range. */
export function Slider<T extends number | number[]>({
  value,
  defaultValue,
  onValueChange,
  min = 0,
  max = 100,
  step = 1,
  label,
  format = String,
  disabled,
  className,
}: {
  value?: T;
  defaultValue?: T;
  onValueChange?: (v: T) => void;
  min?: number;
  max?: number;
  step?: number;
  label: string;
  format?: (n: number) => string;
  disabled?: boolean;
  className?: string;
}) {
  const [raw, set] = useControlled<number | number[]>(
    value,
    defaultValue ?? min,
    onValueChange as (v: number | number[]) => void,
  );
  const values = Array.isArray(raw) ? raw : [raw];
  const track = useRef<HTMLDivElement>(null);
  const dragging = useRef(0);
  const [held, setHeld] = useState<number | null>(null);
  const pct = (n: number) => ((n - min) / (max - min)) * 100;

  const update = (i: number, n: number) => {
    const snapped = Number((Math.round((n - min) / step) * step + min).toFixed(6));
    const v = clamp(snapped, values[i - 1] ?? min, values[i + 1] ?? max);
    if (v !== values[i]) set(Array.isArray(raw) ? values.map((x, j) => (j === i ? v : x)) : v);
  };
  const at = (x: number) => {
    const r = track.current!.getBoundingClientRect();
    const ratio = clamp((x - r.left) / r.width, 0, 1);
    return min + (getComputedStyle(track.current!).direction === "rtl" ? 1 - ratio : ratio) * (max - min);
  };
  const keys = (e: KeyboardEvent, i: number) => {
    const by: Record<string, number> = {
      ArrowRight: step,
      ArrowUp: step,
      ArrowLeft: -step,
      ArrowDown: -step,
      PageUp: step * 10,
      PageDown: -step * 10,
    };
    const next =
      e.key === "Home" ? min : e.key === "End" ? max : by[e.key] !== undefined ? values[i] + by[e.key] : null;
    if (next !== null) {
      e.preventDefault();
      update(i, next);
    }
  };
  return (
    <div className={cn("w-full", disabled && "pointer-events-none opacity-50", className)}>
      <div className="mb-2 flex justify-between gap-4 text-sm">
        <span className="font-medium">{label}</span>
        <span className="text-muted-foreground tabular-nums">{values.map(format).join(" to ")}</span>
      </div>
      <div
        ref={track}
        className="relative flex h-5 touch-none items-center"
        onPointerDown={(e) => {
          const n = at(e.clientX);
          let i = 0;
          values.forEach((v, j) => {
            if (Math.abs(v - n) < Math.abs(values[i] - n) || (v === values[i] && n > v)) i = j;
          });
          dragging.current = i;
          setHeld(i);
          e.currentTarget.setPointerCapture(e.pointerId);
          update(i, n);
          (track.current!.querySelectorAll('[role="slider"]')[i] as HTMLElement).focus({ preventScroll: true });
          e.preventDefault();
        }}
        onPointerUp={() => setHeld(null)}
        onPointerCancel={() => setHeld(null)}
        onPointerMove={(e) => {
          if (e.currentTarget.hasPointerCapture(e.pointerId)) update(dragging.current, at(e.clientX));
        }}
      >
        <div className="h-1.5 w-full rounded-full bg-input/60" />
        <div
          className={cn(
            "absolute h-1.5 rounded-full bg-primary",
            held === null && "transition-[inset-inline] duration-220 ease-glide",
          )}
          style={{
            insetInlineStart: values.length > 1 ? `${pct(values[0])}%` : 0,
            insetInlineEnd: `${100 - pct(values[values.length - 1])}%`,
          }}
        />
        {values.map((v, i) => (
          <div
            key={i}
            role="slider"
            tabIndex={disabled ? -1 : 0}
            aria-label={values.length > 1 ? `${label}, ${i ? "maximum" : "minimum"}` : label}
            aria-valuemin={values[i - 1] ?? min}
            aria-valuemax={values[i + 1] ?? max}
            aria-valuenow={v}
            aria-valuetext={format(v)}
            onKeyDown={(e) => keys(e, i)}
            className={cn(
              "absolute -ms-2.5 size-5 cursor-grab rounded-full border-[5px] border-primary bg-card shadow-sm transition-[scale] duration-200 ease-spring hover:scale-105 active:cursor-grabbing",
              held === i && "scale-125",
              held === null && "transition-[scale,inset-inline-start] duration-220 ease-glide",
            )}
            style={{ insetInlineStart: `${pct(v)}%` }}
          >
            {held === i && (
              <span
                aria-hidden
                className="absolute bottom-6 left-1/2 -translate-x-1/2 animate-pop rounded-md bg-foreground px-2 py-1 text-xs font-medium whitespace-nowrap text-background"
              >
                {format(v)}
              </span>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

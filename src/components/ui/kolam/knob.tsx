"use client";
import { useRef } from "react";
import { cn } from "@/lib/utils";
import { clamp, useControlled } from "@/lib/kolam/utils";

/** A dial to turn. Drag up or down, scroll with the arrow keys, or double-click to go back to the start. */
export function Knob({
  value,
  defaultValue = 0,
  onValueChange,
  min = 0,
  max = 100,
  step = 1,
  label,
  format = String,
  size = 72,
  disabled,
  className,
}: {
  value?: number;
  defaultValue?: number;
  onValueChange?: (v: number) => void;
  min?: number;
  max?: number;
  step?: number;
  label: string;
  format?: (n: number) => string;
  /** In px. */
  size?: number;
  disabled?: boolean;
  className?: string;
}) {
  const [current, set] = useControlled(value, defaultValue, onValueChange);
  const drag = useRef({ y: 0, from: 0 });
  const part = clamp((current - min) / (max - min || 1), 0, 1);
  const to = (n: number) => {
    const next = clamp(Number((Math.round((n - min) / step) * step + min).toFixed(6)), min, max);
    if (next !== current) set(next);
  };
  return (
    <div className={cn("inline-grid justify-items-center gap-1.5 text-sm", disabled && "pointer-events-none opacity-50", className)}>
      <div
        role="slider"
        tabIndex={disabled ? -1 : 0}
        aria-label={label}
        aria-orientation="vertical"
        aria-valuemin={min}
        aria-valuemax={max}
        aria-valuenow={current}
        aria-valuetext={format(current)}
        aria-disabled={disabled || undefined}
        onPointerDown={(e) => {
          e.currentTarget.setPointerCapture(e.pointerId);
          drag.current = { y: e.clientY, from: current };
        }}
        onPointerMove={(e) => {
          // The whole range takes 160px, or 640px with Shift for fine changes.
          if (e.currentTarget.hasPointerCapture(e.pointerId))
            to(drag.current.from + ((drag.current.y - e.clientY) / (e.shiftKey ? 640 : 160)) * (max - min));
        }}
        onDoubleClick={() => to(defaultValue)}
        onKeyDown={(e) => {
          const next = {
            ArrowUp: current + step,
            ArrowRight: current + step,
            ArrowDown: current - step,
            ArrowLeft: current - step,
            PageUp: current + step * 10,
            PageDown: current - step * 10,
            Home: min,
            End: max,
          }[e.key];
          if (next === undefined) return;
          e.preventDefault();
          to(next);
        }}
        className="relative cursor-ns-resize touch-none rounded-full"
        style={{ width: size, height: size }}
      >
        {/* 270 of 360 degrees, so the gap sits at the bottom. */}
        <svg viewBox="0 0 100 100" aria-hidden fill="none" strokeWidth="7" strokeLinecap="round" className="size-full rotate-135">
          <circle cx="50" cy="50" r="45" pathLength={360} strokeDasharray="270 360" stroke="var(--field)" />
          <circle cx="50" cy="50" r="45" pathLength={360} strokeDasharray={`${part * 270} 720`} stroke="var(--primary)" opacity={part ? 1 : 0} />
        </svg>
        <span aria-hidden className="absolute inset-[15%] rounded-full bg-card shadow-raised" style={{ rotate: `${part * 270 - 135}deg` }}>
          <span className="absolute top-[12%] left-1/2 h-[22%] w-[7%] -translate-x-1/2 rounded-full bg-primary" />
        </span>
      </div>
      <span aria-hidden className="font-medium tabular-nums">
        {format(current)}
      </span>
      <span aria-hidden className="text-[13px] text-muted-foreground">
        {label}
      </span>
    </div>
  );
}

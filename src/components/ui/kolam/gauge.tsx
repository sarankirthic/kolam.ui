"use client";
import { type ReactNode } from "react";
import { Roll } from "@/lib/kolam/motion";
import { cn } from "@/lib/utils";
import { clamp } from "@/lib/kolam/utils";

/** The warning text color is too brown for a wide line. */
const ARC = { success: "var(--success)", warning: "var(--chart-4)", destructive: "var(--destructive)" };

/** One reading on a dial. Give it `zones` to say which readings are fine and which are not. */
export function Gauge({
  value,
  min = 0,
  max = 100,
  label,
  format = String,
  zones = [],
  children,
  className,
}: {
  value: number;
  min?: number;
  max?: number;
  label: string;
  format?: (n: number) => string;
  /** In order. Each one runs up to `to`, and its name is shown when the reading is inside it. */
  zones?: { to: number; tone: "success" | "warning" | "destructive"; name: string }[];
  /** Extra text under the label. */
  children?: ReactNode;
  className?: string;
}) {
  const part = (n: number) => clamp((n - min) / (max - min || 1), 0, 1);
  const zone = zones.find((z) => value <= z.to) ?? zones.at(-1);
  // Half a circle with a radius of 80, drawn left to right. pathLength makes its length 100.
  const arc = "M20 100A80 80 0 0 1 180 100";
  return (
    <div className={cn("w-full max-w-64 text-center", className)}>
      <div
        role="meter"
        aria-label={label}
        aria-valuemin={min}
        aria-valuemax={max}
        aria-valuenow={value}
        aria-valuetext={`${format(value)}${zone ? `, ${zone.name}` : ""}`}
        className="relative"
      >
        <svg viewBox="0 0 200 112" aria-hidden fill="none" className="block w-full">
          <path d={arc} pathLength={100} stroke="var(--field)" strokeWidth="13" strokeLinecap="round" />
          <path
            d={arc}
            pathLength={100}
            stroke={zone ? ARC[zone.tone] : "var(--chart-1)"}
            strokeWidth="13"
            strokeLinecap="round"
            strokeDasharray={`${part(value) * 100} 200`}
            opacity={part(value) ? 1 : 0}
            className="transition-[stroke-dasharray,stroke] duration-300 ease-glide"
          />
          {/* Small ticks where one zone ends and the next begins. */}
          {zones.slice(0, -1).map((z) => (
            <line
              key={z.to}
              x1="8"
              x2="2"
              y1="100"
              y2="100"
              stroke="var(--input)"
              strokeWidth="2"
              strokeLinecap="round"
              transform={`rotate(${part(z.to) * 180} 100 100)`}
            />
          ))}
        </svg>
        <span aria-hidden className="absolute inset-x-0 bottom-0 grid justify-items-center">
          <Roll className="text-3xl font-semibold tracking-tight">{format(value)}</Roll>
          {zone && (
            <span className={cn("text-[13px] font-medium", { success: "text-success", warning: "text-warning", destructive: "text-destructive" }[zone.tone])}>
              {zone.name}
            </span>
          )}
        </span>
      </div>
      <p className="mt-2 text-sm font-medium">{label}</p>
      {children && <div className="text-[13px] text-muted-foreground">{children}</div>}
    </div>
  );
}

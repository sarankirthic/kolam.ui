"use client";
import { type ReactNode } from "react";
import { TbCheck } from "react-icons/tb";
import { Roll } from "@/lib/kolam/motion";
import { cn } from "@/lib/utils";
import { clamp } from "@/lib/kolam/utils";

/** Progress in a circle. Shows a tick at the end. */
export function ProgressRing({
  value,
  max = 100,
  label,
  size = 72,
  thickness = 8,
  color = "var(--primary)",
  children,
  className,
}: {
  value: number;
  max?: number;
  label: string;
  /** In px. */
  size?: number;
  /** Out of 100, the width of the ring. */
  thickness?: number;
  /** Any CSS color. */
  color?: string;
  /** Goes in the middle, in place of the percentage. */
  children?: ReactNode;
  className?: string;
}) {
  const part = clamp(value / (max || 1), 0, 1);
  const r = 50 - thickness / 2;
  return (
    <span
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={max}
      aria-valuenow={clamp(value, 0, max)}
      className={cn("relative inline-grid shrink-0 place-items-center", className)}
      style={{ width: size, height: size }}
    >
      <svg viewBox="0 0 100 100" aria-hidden fill="none" strokeWidth={thickness} strokeLinecap="round" className="absolute inset-0 -rotate-90">
        <circle cx="50" cy="50" r={r} stroke="var(--field)" />
        <circle
          cx="50"
          cy="50"
          r={r}
          pathLength={100}
          stroke={color}
          strokeDasharray={`${part * 100} 200`}
          opacity={part ? 1 : 0}
          className="transition-[stroke-dasharray,opacity] duration-280 ease-glide"
        />
      </svg>
      <span aria-hidden className="relative font-semibold tabular-nums" style={{ fontSize: size * 0.22 }}>
        {children ?? (part === 1 ? <TbCheck className="animate-pop text-[1.9em]" style={{ color }} /> : <Roll>{`${Math.floor(part * 100)}%`}</Roll>)}
      </span>
    </span>
  );
}

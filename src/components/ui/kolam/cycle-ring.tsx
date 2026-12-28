"use client";
import { type ReactNode } from "react";
import { cn } from "@/lib/utils";

export type CycleRingDay = {
  /** Solid for what happened, outline for an estimate, diamond for a second kind of day. */
  mark?: "solid" | "outline" | "diamond";
  /** Any CSS color. */
  color?: string;
};

const R = 42;
const at = (turn: number, r: number) => {
  const a = (turn - 0.25) * Math.PI * 2;
  return [50 + r * Math.cos(a), 50 + r * Math.sin(a)];
};
/** One of the two lines that cross between dots, so every dot sits in its own loop. */
function strand(count: number, side: 1 | -1) {
  const sway = Math.min(4.6, (Math.PI * R) / count);
  const steps = count * 10;
  return Array.from({ length: steps + 1 }, (_, i) => {
    const day = (i / steps) * count - 0.5;
    const [x, y] = at(day / count, R + side * sway * Math.cos(day * Math.PI));
    return `${i ? "L" : "M"}${x.toFixed(2)} ${y.toFixed(2)}`;
  }).join("");
}

/** A repeating run of days as a ring of dots, with a kolam line looped around them up to the current day. */
export function CycleRing({
  days,
  current = 0,
  label,
  children,
  className,
}: {
  days: CycleRingDay[];
  /** The current day, counted from 1. */
  current?: number;
  /** Says in words what the ring shows. */
  label: string;
  /** Goes in the middle. */
  children?: ReactNode;
  className?: string;
}) {
  const count = Math.max(days.length, 1);
  const done = Math.min(Math.max(current, 0), count) / count;
  const dot = Math.min(2.1, (0.6 * Math.PI * R) / count);
  const lines = [strand(count, 1), strand(count, -1)];
  return (
    <div className={cn("relative grid aspect-square w-full max-w-80 place-items-center", className)}>
      <svg viewBox="0 0 100 100" role="img" aria-label={label} fill="none" className="absolute inset-0 size-full">
        {lines.map((d, i) => (
          <path key={i} d={d} stroke="var(--border)" strokeWidth={0.6} />
        ))}
        {done > 0 &&
          lines.map((d, i) => (
            <path
              key={i}
              d={d}
              pathLength={100}
              stroke="var(--foreground)"
              strokeWidth={0.7}
              strokeLinecap="round"
              strokeDasharray={`${done * 100} 200`}
              className="transition-[stroke-dasharray] duration-280 ease-glide"
            />
          ))}
        {days.map((day, i) => {
          const [x, y] = at(i / count, R);
          const color = day.color ?? "var(--destructive)";
          if (day.mark === "diamond")
            return (
              <rect
                key={i}
                x={x - dot * 0.85}
                y={y - dot * 0.85}
                width={dot * 1.7}
                height={dot * 1.7}
                transform={`rotate(45 ${x} ${y})`}
                fill={color}
              />
            );
          if (day.mark === "outline")
            return <circle key={i} cx={x} cy={y} r={dot * 0.85} stroke={color} strokeWidth={dot * 0.4} />;
          return <circle key={i} cx={x} cy={y} r={day.mark ? dot : dot * 0.45} fill={day.mark ? color : "var(--input)"} />;
        })}
      </svg>
      <div className="relative max-w-[62%] text-center">{children}</div>
    </div>
  );
}

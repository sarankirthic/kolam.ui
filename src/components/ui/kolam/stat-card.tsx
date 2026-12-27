"use client";
import { type ReactNode, useId } from "react";
import { TbArrowDownRight, TbArrowUpRight, TbMinus } from "react-icons/tb";
import { Roll } from "@/lib/kolam/motion";
import { cn } from "@/lib/utils";

/** One number that matters, how it changed, and its recent shape. */
export function StatCard({
  label,
  value,
  change,
  goodWhen = "up",
  since,
  points,
  icon,
  className,
}: {
  label: string;
  /** Already formatted, such as "₹4,20,000". */
  value: string;
  /** Percent change. Negative means it fell. */
  change?: number;
  /** Which direction is good news. Use "down" for costs or errors. */
  goodWhen?: "up" | "down";
  /** What the change is measured against, such as "last month". */
  since?: string;
  /** Recent values, oldest first, for the small line. */
  points?: number[];
  icon?: ReactNode;
  className?: string;
}) {
  const id = useId();
  const good = !change ? null : change > 0 === (goodWhen === "up");
  const Arrow = !change ? TbMinus : change > 0 ? TbArrowUpRight : TbArrowDownRight;
  let line = "";
  if (points && points.length > 1) {
    const lo = Math.min(...points),
      span = Math.max(...points) - lo || 1;
    line = points
      .map((p, i) => `${i ? "L" : "M"}${((i / (points.length - 1)) * 100).toFixed(2)} ${(28 - ((p - lo) / span) * 24).toFixed(2)}`)
      .join("");
  }
  return (
    <section aria-label={label} className={cn("w-full overflow-hidden rounded-xl bg-card shadow-raised", className)}>
      <div className="grid gap-1 px-5 pt-4.5 pb-3">
        <div className="flex items-center justify-between text-sm text-muted-foreground">
          {label}
          <span aria-hidden className="text-base">
            {icon}
          </span>
        </div>
        <Roll className="text-3xl font-semibold tracking-tight">{value}</Roll>
        {change !== undefined && (
          <p className="flex items-center gap-1.5 text-[13px] text-muted-foreground">
            <span
              className={cn(
                "inline-flex items-center gap-0.5 font-medium tabular-nums",
                good === true && "text-success",
                good === false && "text-destructive",
              )}
            >
              <Arrow aria-hidden />
              <span className="sr-only">{change > 0 ? "Up" : change < 0 ? "Down" : "No change"} </span>
              {Math.abs(change)}%
            </span>
            {since && `from ${since}`}
          </p>
        )}
      </div>
      {line && (
        <svg aria-hidden viewBox="0 0 100 32" preserveAspectRatio="none" className="block h-14 w-full text-(--chart-1)">
          <linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="currentColor" stopOpacity=".25" />
            <stop offset="1" stopColor="currentColor" stopOpacity="0" />
          </linearGradient>
          <path d={`${line}L100 32L0 32Z`} fill={`url(#${id})`} />
          <path d={line} fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
        </svg>
      )}
    </section>
  );
}

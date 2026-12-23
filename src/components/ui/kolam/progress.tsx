"use client";
import { type CSSProperties } from "react";
import { Roll } from "@/lib/kolam/motion";
import { cn } from "@/lib/utils";
import { clamp } from "@/lib/kolam/utils";

/** Leave `value` out when you can't measure the work. */
export function Progress({
  value,
  max = 100,
  label,
  showValue = true,
  className,
}: {
  value?: number;
  max?: number;
  label: string;
  showValue?: boolean;
  className?: string;
}) {
  const pct = value === undefined ? null : clamp((value / max) * 100, 0, 100);
  return (
    <div className={cn("w-full", className)}>
      <div className="mb-1.5 flex justify-between text-sm">
        <span className="font-medium">{label}</span>
        {showValue && pct !== null && <Roll className="text-muted-foreground">{`${Math.round(pct)}%`}</Roll>}
      </div>
      <div
        role="progressbar"
        aria-label={label}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={pct ?? undefined}
        className="h-2 overflow-hidden rounded-full bg-field shadow-[inset_0_1px_2px_rgb(0_0_0/.12)]"
      >
        {pct === null ? (
          <div className="shimmer h-full" style={{ "--shimmer": "var(--primary)" } as CSSProperties} />
        ) : (
          <div
            className="h-full w-full rounded-full rtl:-scale-x-100 bg-primary transition-[translate] duration-260 ease-glide"
            style={{ translate: `${pct - 100}% 0` }}
          />
        )}
      </div>
    </div>
  );
}

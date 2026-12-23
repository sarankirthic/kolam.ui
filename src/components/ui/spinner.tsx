"use client";
import { cn } from "@/lib/utils";

export function Spinner({
  size = 18,
  label = "Loading",
  className,
}: {
  size?: number;
  label?: string;
  className?: string;
}) {
  return (
    <span role="status" className={cn("inline-flex", className)}>
      <svg width={size} height={size} viewBox="0 0 24 24" className="animate-[spin_1.6s_linear_infinite]" aria-hidden>
        <circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" strokeWidth="2.5" opacity=".2" />
        <circle
          cx="12"
          cy="12"
          r="9"
          className="animate-[spin-arc_1.4s_ease-in-out_infinite]"
          strokeDasharray="20 60"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.5"
          strokeLinecap="round"
        />
      </svg>
      <span className="sr-only">{label}</span>
    </span>
  );
}

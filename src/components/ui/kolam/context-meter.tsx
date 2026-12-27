"use client";
import { type ReactNode } from "react";
import { Roll } from "@/lib/kolam/motion";
import { cn } from "@/lib/utils";

export type ContextPart = { label: string; tokens: number; color?: string };
const short = (n: number) =>
  n >= 1e6 ? `${+(n / 1e6).toFixed(1)}M` : n >= 1000 ? `${+(n / 1000).toFixed(n < 1e4 ? 1 : 0)}K` : String(n);

/** How full a model's context is, and what is filling it. */
export function ContextMeter({
  parts,
  limit,
  warnAt = 0.8,
  label = "Context",
  action,
  className,
}: {
  parts: ContextPart[];
  /** The most tokens the model can hold. */
  limit: number;
  /** Share of the limit, from 0 to 1, where the warning starts. */
  warnAt?: number;
  label?: string;
  /** Shown with the warning, such as a button that shortens the chat. */
  action?: ReactNode;
  className?: string;
}) {
  const used = parts.reduce((sum, p) => sum + p.tokens, 0);
  const share = limit ? used / limit : 0;
  const color = (i: number) => parts[i].color ?? `var(--chart-${(i % 8) + 1})`;
  // When it is over the limit, the bar shows the parts against each other instead.
  const whole = Math.max(used, limit) || 1;
  return (
    <div className={cn("grid w-full gap-3 text-sm", className)}>
      <div className="flex items-baseline justify-between gap-4">
        <span className="font-medium">{label}</span>
        <span className={cn("transition-colors", share >= warnAt ? "text-warning" : "text-muted-foreground")}>
          <Roll>{short(used)}</Roll> of {short(limit)} · <Roll>{`${Math.round(share * 100)}%`}</Roll>
        </span>
      </div>
      <div
        role="meter"
        aria-label={`${label} used`}
        aria-valuemin={0}
        aria-valuemax={limit}
        aria-valuenow={Math.min(used, limit)}
        aria-valuetext={`${short(used)} of ${short(limit)} tokens, ${Math.round(share * 100)}%`}
        className="flex h-2.5 gap-0.5 overflow-hidden rounded-full bg-field"
      >
        {parts.map((p, i) => (
          <span
            key={p.label}
            className="h-full transition-[width] duration-260 ease-glide"
            style={{ width: `${(p.tokens / whole) * 100}%`, background: color(i) }}
          />
        ))}
      </div>
      <ul className="grid gap-x-6 gap-y-1.5 sm:grid-cols-2">
        {parts.map((p, i) => (
          <li key={p.label} className="flex items-center gap-2">
            <span aria-hidden className="size-2.5 rounded-xs" style={{ background: color(i) }} />
            <span className="flex-1 truncate">{p.label}</span>
            <span className="text-muted-foreground tabular-nums">{short(p.tokens)}</span>
          </li>
        ))}
      </ul>
      {share >= warnAt && (
        <div role="status" className="flex animate-rise items-center justify-between gap-3 rounded-md bg-highlight/20 px-3 py-2 text-[13px] text-warning">
          {share >= 1 ? "Over the limit. The oldest messages will be left out." : `${short(limit - used)} tokens left`}
          {action}
        </div>
      )}
    </div>
  );
}

"use client";
import { useState } from "react";
import { cn } from "@/lib/utils";

/** Parts of a whole. Point at a part, or at its row, to read it in the middle. */
export function DonutChart({
  data,
  title,
  total,
  format = (n) => n.toLocaleString("en-IN"),
  className,
}: {
  /** Up to eight parts. Anything past the seventh is added up as "Other". */
  data: { label: string; value: number }[];
  title: string;
  /** The word under the total, such as "orders". */
  total: string;
  format?: (n: number) => string;
  className?: string;
}) {
  const [at, setAt] = useState<number | null>(null);
  const kept = data.length > 8 ? [...data.slice(0, 7), { label: "Other", value: data.slice(7).reduce((n, d) => n + d.value, 0) }] : data;
  const sum = kept.reduce((n, d) => n + d.value, 0);
  const share = (n: number) => (sum ? n / sum : 0);
  let before = 0;
  const parts = kept.map((d, i) => {
    const from = before;
    before += share(d.value) * 100;
    return { ...d, from, size: share(d.value) * 100, color: `var(--chart-${i + 1})` };
  });
  const shown = at === null ? null : parts[at];
  const gap = parts.filter((p) => p.size > 0).length > 1 ? 0.7 : 0;
  return (
    <figure className={cn("w-full text-sm", className)}>
      <figcaption className="mb-4 font-semibold">{title}</figcaption>
      <div className="flex flex-wrap items-center justify-center gap-x-8 gap-y-5">
        <div className="relative size-44 shrink-0">
          <svg viewBox="0 0 100 100" aria-hidden className="size-full -rotate-90" fill="none">
            {!sum && <circle cx="50" cy="50" r="41" stroke="var(--field)" strokeWidth="13" />}
            {parts.map((p, i) => (
              <circle
                key={p.label}
                cx="50"
                cy="50"
                r="41"
                pathLength={100}
                stroke={p.color}
                strokeWidth={at === i ? 16 : 13}
                strokeDasharray={`${Math.max(0, p.size - gap)} 200`}
                strokeDashoffset={-p.from - gap / 2}
                opacity={at === null || at === i ? 1 : 0.35}
                onPointerEnter={() => setAt(i)}
                onPointerLeave={() => setAt(null)}
                className="[pointer-events:visibleStroke] transition-[stroke-width,opacity,stroke-dasharray,stroke-dashoffset] duration-200 ease-glide"
              />
            ))}
          </svg>
          <div className="pointer-events-none absolute inset-0 grid place-content-center px-8 text-center">
            <span className="text-2xl font-semibold tracking-tight tabular-nums">{format(shown ? shown.value : sum)}</span>
            <span className="truncate text-[13px] text-muted-foreground">{shown ? shown.label : total}</span>
          </div>
        </div>
        <ul className="min-w-52 flex-1">
          {parts.map((p, i) => (
            <li
              key={p.label}
              onPointerEnter={() => setAt(i)}
              onPointerLeave={() => setAt(null)}
              className={cn("flex h-8 items-center gap-2.5 rounded-sm px-2 transition-colors duration-150", at === i && "bg-muted")}
            >
              <span aria-hidden className="size-2.5 shrink-0 rounded-[3px]" style={{ background: p.color }} />
              <span className="min-w-0 flex-1 truncate">{p.label}</span>
              <span className="tabular-nums">{format(p.value)}</span>
              <span className="w-10 text-end text-muted-foreground tabular-nums">{Math.round(p.size)}%</span>
            </li>
          ))}
        </ul>
      </div>
    </figure>
  );
}

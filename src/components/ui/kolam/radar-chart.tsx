"use client";
import { useState } from "react";
import { cn } from "@/lib/utils";
import { clamp } from "@/lib/kolam/utils";

/** Compares a few things across the same three or more measures. All measures share one scale. */
export function RadarChart({
  axes,
  series,
  max = 100,
  title,
  className,
}: {
  /** The measures, clockwise from the top. */
  axes: string[];
  /** Up to three. More than that is hard to read. */
  series: { label: string; values: number[] }[];
  max?: number;
  title: string;
  className?: string;
}) {
  const [at, setAt] = useState<number | null>(null);
  const kept = series.slice(0, 3);
  const point = (i: number, part: number, r = 78) => {
    const turn = (i / axes.length) * Math.PI * 2 - Math.PI / 2;
    return [Math.cos(turn) * r * part, Math.sin(turn) * r * part] as const;
  };
  const ring = (part: number) => axes.map((_, i) => point(i, part).map((n) => n.toFixed(2)).join(",")).join(" ");
  return (
    <figure className={cn("w-full max-w-md text-sm", className)}>
      <div className="mb-2 flex flex-wrap items-center gap-x-4 gap-y-1">
        <figcaption className="me-auto font-semibold">{title}</figcaption>
        {kept.map((s, i) => (
          <span key={s.label} className="flex items-center gap-1.5 text-[13px] text-muted-foreground">
            <span aria-hidden className="h-0.5 w-3 rounded" style={{ background: `var(--chart-${i + 1})` }} />
            {s.label}
          </span>
        ))}
      </div>
      <svg viewBox="-135 -102 270 204" aria-hidden className="block w-full" onPointerLeave={() => setAt(null)}>
        {[0.25, 0.5, 0.75, 1].map((p) => (
          <polygon key={p} points={ring(p)} fill="none" stroke="var(--border)" />
        ))}
        {axes.map((a, i) => {
          const [x, y] = point(i, 1),
            [tx, ty] = point(i, 1, 90);
          return (
            <g key={a}>
              <line x2={x} y2={y} stroke={at === i ? "var(--muted-foreground)" : "var(--border)"} />
              <text
                x={tx}
                y={ty + 3.5}
                textAnchor={Math.abs(tx) < 8 ? "middle" : tx > 0 ? "start" : "end"}
                className={cn("text-[10px]", at === i ? "fill-foreground font-medium" : "fill-muted-foreground")}
              >
                {a}
              </text>
            </g>
          );
        })}
        <g className="animate-pop [transform-origin:0_0]">
          {kept.map((s, k) => (
            <g key={s.label}>
              <polygon
                points={axes.map((_, i) => point(i, clamp((s.values[i] ?? 0) / max, 0, 1)).map((n) => n.toFixed(2)).join(",")).join(" ")}
                fill={`var(--chart-${k + 1})`}
                fillOpacity=".12"
                stroke={`var(--chart-${k + 1})`}
                strokeWidth="1.6"
                strokeLinejoin="round"
              />
              {axes.map((a, i) => {
                const [cx, cy] = point(i, clamp((s.values[i] ?? 0) / max, 0, 1));
                return <circle key={a} cx={cx} cy={cy} r={at === i ? 3.6 : 2.4} fill={`var(--chart-${k + 1})`} stroke="var(--background)" strokeWidth="1" />;
              })}
            </g>
          ))}
        </g>
        {/* A slice for each measure, so you only need to point near it. */}
        {axes.map((a, i) => {
          const [x1, y1] = point(i - 0.5, 1, 125),
            [x2, y2] = point(i + 0.5, 1, 125);
          return <polygon key={a} points={`0,0 ${x1},${y1} ${x2},${y2}`} fill="transparent" onPointerEnter={() => setAt(i)} />;
        })}
      </svg>
      <table className="mt-3 w-full text-[13px] tabular-nums">
        <thead className="text-muted-foreground">
          <tr className="border-b border-border">
            <th className="py-1.5 text-start font-medium">Measure</th>
            {kept.map((s) => (
              <th key={s.label} className="py-1.5 text-end font-medium">
                {s.label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {axes.map((a, i) => (
            <tr key={a} onPointerEnter={() => setAt(i)} onPointerLeave={() => setAt(null)} className={cn("transition-colors duration-150", at === i && "bg-muted")}>
              <th className="py-1 text-start font-normal">{a}</th>
              {kept.map((s) => (
                <td key={s.label} className="py-1 text-end">
                  {s.values[i] ?? 0}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </figure>
  );
}

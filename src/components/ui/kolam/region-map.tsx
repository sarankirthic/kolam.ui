"use client";
import { type KeyboardEvent, useMemo, useRef, useState } from "react";
import { INDIA, INDIA_DOTS, INDIA_VIEW } from "@/components/ui/kolam/india-map";
import { Roll, Swap } from "@/lib/kolam/motion";
import { cn } from "@/lib/utils";
import { useControlled } from "@/lib/kolam/utils";

const letters = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz";
const steps = [34, 50, 66, 83, 100];
const fill = (level: number) =>
  level < 0
    ? "color-mix(in oklab, var(--foreground) 17%, var(--card))"
    : `color-mix(in oklab, var(--chart-1) ${steps[level]}%, var(--card))`;

/** India by state and union territory, as true shapes or as dots. Stronger color means more, and grey means no data. */
export function RegionMap({
  values,
  label,
  view = "shapes",
  format = (n) => n.toLocaleString("en-IN"),
  selected,
  onSelect,
  className,
}: {
  /** A number for each state code, such as { TN: 9200 }. */
  values: Record<string, number>;
  label: string;
  view?: "shapes" | "dots";
  format?: (n: number) => string;
  selected?: string;
  onSelect?: (id: string) => void;
  className?: string;
}) {
  const [hover, setHover] = useState<string | null>(null);
  const [picked, pick] = useControlled(selected, "", onSelect);
  const svg = useRef<SVGSVGElement>(null);
  const max = Math.max(1, ...Object.values(values));
  const level = (id: string) => (values[id] === undefined ? -1 : Math.min(4, Math.floor((values[id] / max) * 5)));
  const shown = INDIA.find((r) => r.id === (hover ?? picked));

  const dots = useMemo(() => {
    const out: Record<string, string> = {},
      { step, rows } = INDIA_DOTS;
    rows.split("\n").forEach((row, y) =>
      [...row].forEach((letter, x) => {
        const region = INDIA[letters.indexOf(letter)];
        if (region)
          out[region.id] =
            `${out[region.id] ?? ""}M${((x + 0.5) * step).toFixed(1)} ${((y + 0.5) * step).toFixed(1)}h0`;
      }),
    );
    return out;
  }, []);

  // Arrow keys move to the nearest state in that direction.
  const onKeyDown = (e: KeyboardEvent, id: string) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      return pick(picked === id ? "" : id);
    }
    const way = { ArrowRight: [1, 0], ArrowLeft: [-1, 0], ArrowDown: [0, 1], ArrowUp: [0, -1] }[e.key];
    if (!way) return;
    e.preventDefault();
    const [x, y] = INDIA.find((r) => r.id === id)!.center;
    let best = "",
      least = Infinity;
    for (const r of INDIA) {
      const dx = r.center[0] - x,
        dy = r.center[1] - y,
        along = dx * way[0] + dy * way[1],
        off = Math.abs(dx * way[1]) + Math.abs(dy * way[0]);
      if (along > 4 && along + off * 2 < least) {
        least = along + off * 2;
        best = r.id;
      }
    }
    if (best) svg.current!.querySelector<SVGElement>(`[data-region="${best}"]`)?.focus();
  };
  const active = hover ?? picked;
  // The state in focus is drawn last, so its outline is never covered.
  const order = active ? [...INDIA.filter((r) => r.id !== active), INDIA.find((r) => r.id === active)!] : INDIA;

  return (
    <div className={cn("grid w-full max-w-md gap-3", className)}>
      <p aria-live="polite" className="flex min-h-6 justify-between gap-4 text-sm">
        <Swap id={shown?.id ?? ""}>
          <span className="font-semibold">{shown?.name ?? label}</span>
        </Swap>
        {shown && <Roll>{values[shown.id] === undefined ? "No data" : format(values[shown.id])}</Roll>}
      </p>
      <svg
        ref={svg}
        viewBox={`0 0 ${INDIA_VIEW[0]} ${INDIA_VIEW[1]}`}
        role="group"
        aria-label={`${label}, map of India`}
        className="w-full overflow-visible"
        onPointerLeave={() => setHover(null)}
      >
        {order.map((r) => {
          const l = level(r.id),
            on = active === r.id;
          return (
            <g
              key={r.id}
              data-region={r.id}
              role="button"
              tabIndex={r.id === (picked || "TN") ? 0 : -1}
              aria-label={`${r.name}: ${l < 0 ? "no data" : format(values[r.id])}`}
              aria-pressed={picked === r.id}
              onClick={() => pick(picked === r.id ? "" : r.id)}
              onPointerEnter={() => setHover(r.id)}
              onFocus={() => setHover(r.id)}
              onBlur={() => setHover(null)}
              onKeyDown={(e) => onKeyDown(e, r.id)}
              className="cursor-pointer outline-none"
            >
              {view === "shapes" ? (
                <path
                  d={r.path}
                  strokeLinejoin="round"
                  style={{
                    fill: fill(l),
                    stroke: on ? "var(--foreground)" : "var(--background)",
                    strokeWidth: on ? 1.8 : 0.9,
                  }}
                  className="transition-[fill,stroke] duration-200"
                />
              ) : (
                <>
                  <path d={r.path} fill="transparent" />
                  <path
                    d={dots[r.id]}
                    strokeLinecap="round"
                    style={{ stroke: on ? "var(--foreground)" : fill(l), strokeWidth: on ? 8.4 : 7 }}
                    className="transition-[stroke,stroke-width] duration-200 ease-glide"
                  />
                </>
              )}
              {/* A wider target for the smallest places. */}
              {r.small && (
                <circle
                  cx={r.center[0]}
                  cy={r.center[1]}
                  r="9"
                  fill="transparent"
                  stroke={on ? "var(--foreground)" : "none"}
                  strokeWidth="1.4"
                />
              )}
            </g>
          );
        })}
      </svg>
      <div className="flex items-center gap-2 text-xs text-muted-foreground tabular-nums">
        0
        <span className="flex gap-0.5">
          {steps.map((_, i) => (
            <span key={i} className="h-2.5 w-7 first:rounded-s last:rounded-e" style={{ background: fill(i) }} />
          ))}
        </span>
        {format(max)}
      </div>
    </div>
  );
}

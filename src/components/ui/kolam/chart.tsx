"use client";
import { type PointerEvent, useEffect, useRef, useState } from "react";
import { Table } from "@/components/ui/kolam/table";
import { cn } from "@/lib/utils";
import { clamp } from "@/lib/kolam/utils";

export type Series = { key: string; label: string };
const niceMax = (n: number) => {
  const p = 10 ** Math.floor(Math.log10(n || 1));
  return [1, 2, 3, 4, 5, 6, 8, 10].map((m) => m * p).find((m) => m >= n)!;
};
/** Line, area or bar on one axis, for values of zero or more. Up to eight series keep a fixed color order. */
export function Chart({
  type = "line",
  data,
  x,
  series,
  title,
  format = (n) => n.toLocaleString("en-IN"),
  height = 240,
  className,
}: {
  type?: "line" | "area" | "bar";
  data: Record<string, string | number>[];
  x: string;
  series: Series[];
  title: string;
  format?: (n: number) => string;
  height?: number;
  className?: string;
}) {
  const box = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(560);
  const [at, setAt] = useState<number | null>(null);
  const [off, setOff] = useState<string[]>([]);
  const [asTable, setAsTable] = useState(false);
  useEffect(() => {
    if (!box.current) return;
    const o = new ResizeObserver(([e]) => setWidth(Math.max(240, e.contentRect.width)));
    o.observe(box.current);
    return () => o.disconnect();
  }, [asTable]);
  const all = series.slice(0, 8).map((s, i) => ({ ...s, color: `var(--chart-${i + 1})` }));
  const shown = all.filter((s) => !off.includes(s.key));
  const v = (d: Record<string, string | number>, k: string) => Number(d[k]) || 0;
  const top = niceMax(Math.max(0, ...data.flatMap((d) => shown.map((s) => v(d, s.key)))));
  const L = 12 + Math.max(...[0, top / 2, top].map((n) => format(n).length)) * 7.5,
    R = 10,
    T = 10,
    B = 26;
  const iw = width - L - R,
    ih = height - T - B,
    band = iw / data.length;
  const px = (i: number) =>
    type === "bar" ? L + band * (i + 0.5) : L + (data.length > 1 ? (i / (data.length - 1)) * iw : iw / 2);
  const py = (n: number) => T + ih - (n / top) * ih;
  const every = Math.ceil(data.length / Math.max(1, Math.floor(iw / 58)));
  const barW = Math.min(24, (band * 0.7 - 2 * (shown.length - 1)) / Math.max(1, shown.length));
  const locate = (e: PointerEvent<SVGSVGElement>) => {
    const mx = e.clientX - e.currentTarget.getBoundingClientRect().left - L;
    setAt(
      clamp(type === "bar" ? Math.floor(mx / band) : Math.round((mx / iw) * (data.length - 1)), 0, data.length - 1),
    );
  };
  return (
    <figure className={cn("w-full", className)}>
      <div className="mb-3 flex flex-wrap items-center gap-x-4 gap-y-1.5">
        <figcaption className="me-auto text-sm font-semibold">{title}</figcaption>
        {all.length > 1 &&
          all.map((s) => (
            <button
              key={s.key}
              type="button"
              aria-pressed={!off.includes(s.key)}
              onClick={() =>
                setOff(off.includes(s.key) ? off.filter((k) => k !== s.key) : shown.length > 1 ? [...off, s.key] : off)
              }
              className={cn(
                "flex items-center gap-1.5 rounded text-[13px] text-muted-foreground",
                off.includes(s.key) && "line-through opacity-60",
              )}
            >
              <span
                className={cn("w-3", type === "bar" ? "h-3 rounded-[3px]" : "h-0.5 rounded")}
                style={{ background: s.color }}
              />
              {s.label}
            </button>
          ))}
        <button
          type="button"
          className="rounded text-[13px] font-medium text-primary"
          onClick={() => setAsTable(!asTable)}
        >
          {asTable ? "Show chart" : "Show table"}
        </button>
      </div>
      {asTable ? (
        <Table
          caption={title}
          rows={data}
          rowId={(r) => String(r[x])}
          columns={[
            { key: x, header: x[0].toUpperCase() + x.slice(1) },
            ...all.map((s) => ({
              key: s.key,
              header: s.label,
              align: "end" as const,
              cell: (r: Record<string, string | number>) => format(v(r, s.key)),
            })),
          ]}
        />
      ) : (
        <div ref={box} className="relative w-full [contain:inline-size]">
          <svg
            width={width}
            height={height}
            role="img"
            aria-label={`${title}. ${type} chart with ${data.length} points. Use left and right arrows to read values.`}
            tabIndex={0}
            className="block touch-pan-y"
            onPointerMove={locate}
            onPointerDown={locate}
            onPointerLeave={() => setAt(null)}
            onBlur={() => setAt(null)}
            onKeyDown={(e) => {
              const d = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
              if (d) {
                e.preventDefault();
                setAt(clamp((at ?? (d > 0 ? -1 : data.length)) + d, 0, data.length - 1));
              }
            }}
          >
            {[0, 0.25, 0.5, 0.75, 1].map((f) => (
              <g key={f}>
                <line
                  x1={L}
                  x2={width - R}
                  y1={py(top * f)}
                  y2={py(top * f)}
                  stroke={f ? "var(--border)" : "var(--input)"}
                />
                {f % 0.5 === 0 && (
                  <text
                    x={L - 8}
                    y={py(top * f) + 4}
                    textAnchor="end"
                    className="fill-muted-foreground text-xs tabular-nums"
                  >
                    {format(top * f)}
                  </text>
                )}
              </g>
            ))}
            {data.map(
              (d, i) =>
                i % every === 0 && (
                  <text
                    key={i}
                    x={px(i)}
                    y={height - 7}
                    textAnchor={
                      type === "bar" ? "middle" : i === 0 ? "start" : i === data.length - 1 ? "end" : "middle"
                    }
                    className="fill-muted-foreground text-xs"
                  >
                    {d[x]}
                  </text>
                ),
            )}
            {at !== null &&
              (type === "bar" ? (
                <rect
                  x={L + band * at}
                  y={T}
                  width={band}
                  height={ih}
                  rx="8"
                  fill="var(--muted)"
                  className="transition-[x] duration-200 ease-glide"
                />
              ) : (
                <line x1={px(at)} x2={px(at)} y1={T} y2={T + ih} stroke="var(--muted-foreground)" />
              ))}
            {type === "bar"
              ? data.map((d, i) =>
                  shown.map((s, j) => {
                    const h = (v(d, s.key) / top) * ih,
                      r = Math.min(4, barW / 2, h),
                      bx = px(i) - (barW * shown.length + 2 * (shown.length - 1)) / 2 + j * (barW + 2),
                      y0 = T + ih;
                    return (
                      h > 0 && (
                        <path
                          key={`${i}${s.key}`}
                          fill={s.color}
                          className="animate-[grow-y_.34s_var(--ease-spring)_backwards]"
                          style={{
                            transformBox: "fill-box",
                            transformOrigin: "bottom",
                          }}
                          d={`M${bx} ${y0}V${y0 - h + r}q0 ${-r} ${r} ${-r}h${barW - 2 * r}q${r} 0 ${r} ${r}V${y0}Z`}
                        />
                      )
                    );
                  }),
                )
              : shown.map((s) => {
                  const pts = data.map((d, i) => `${px(i)},${py(v(d, s.key))}`).join("L");
                  return (
                    <g key={s.key}>
                      {type === "area" && (
                        <path
                          d={`M${px(0)},${T + ih}L${pts}L${px(data.length - 1)},${T + ih}Z`}
                          fill={s.color}
                          opacity=".14"
                          className="animate-[fade_.3s_backwards]"
                        />
                      )}
                      <path
                        d={`M${pts}`}
                        fill="none"
                        stroke={s.color}
                        strokeWidth="2"
                        strokeLinejoin="round"
                        strokeLinecap="round"
                        pathLength={1}
                        strokeDasharray="1.02 1.02"
                        className="animate-draw"
                        style={{ animationDuration: ".6s" }}
                      />
                    </g>
                  );
                })}
            {type !== "bar" &&
              at !== null &&
              shown.map((s) => (
                <circle
                  key={s.key}
                  cx={px(at)}
                  cy={py(v(data[at], s.key))}
                  r="4.5"
                  className="transition-[cx,cy] duration-220 ease-glide"
                  fill={s.color}
                  stroke="var(--card)"
                  strokeWidth="2"
                />
              ))}
          </svg>
          {at !== null && (
            <div
              role="status"
              className="pointer-events-none absolute top-2 left-0 z-10 w-40 animate-fade rounded-md bg-popover px-3 py-2 text-[13px] shadow-popup transition-[translate] duration-220 ease-glide"
              style={{ translate: `${px(at) > width / 2 ? px(at) - 172 : px(at) + 12}px 0` }}
            >
              <p className="mb-1 font-medium">{data[at][x]}</p>
              {shown.map((s) => (
                <p key={s.key} className="flex items-center gap-2 text-muted-foreground">
                  <span className="size-2 rounded-full" style={{ background: s.color }} />
                  {s.label}
                  <b className="ms-auto ps-3 font-semibold text-foreground tabular-nums">
                    {format(v(data[at], s.key))}
                  </b>
                </p>
              ))}
            </div>
          )}
        </div>
      )}
    </figure>
  );
}

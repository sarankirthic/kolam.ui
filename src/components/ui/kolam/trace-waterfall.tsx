"use client";
import { useState } from "react";
import { TbChevronRight, TbAlertCircle } from "react-icons/tb";
import { cn } from "@/lib/utils";

export type Span = {
  id: string;
  parent?: string;
  name: string;
  kind: "agent" | "model" | "tool" | "data";
  start: number;
  end: number;
  error?: string;
  meta?: Record<string, string | number>;
};
const spanColor = { agent: "var(--chart-1)", model: "var(--chart-2)", tool: "var(--chart-3)", data: "var(--chart-4)" };
const ms = (n: number) => (n >= 1000 ? `${(n / 1000).toFixed(2)} s` : `${Math.round(n)} ms`);
/** Times are in milliseconds from the start of the run. Select a row for details. */
export function TraceWaterfall({
  spans,
  title = "Trace",
  className,
}: {
  spans: Span[];
  title?: string;
  className?: string;
}) {
  const [closed, setClosed] = useState<string[]>([]);
  const [picked, setPicked] = useState<string | null>(null);
  const total = Math.max(1, ...spans.map((s) => s.end));
  const rows: { s: Span; depth: number; kids: boolean }[] = [];
  const walk = (parent: string | undefined, depth: number) =>
    spans
      .filter((s) => s.parent === parent)
      .sort((a, b) => a.start - b.start)
      .forEach((s) => {
        const kids = spans.some((x) => x.parent === s.id);
        rows.push({ s, depth, kids });
        if (!closed.includes(s.id)) walk(s.id, depth + 1);
      });
  walk(undefined, 0);
  const detail = spans.find((s) => s.id === picked);
  const kinds = (Object.keys(spanColor) as Span["kind"][]).filter((k) => spans.some((s) => s.kind === k));
  return (
    <section
      aria-label={title}
      className={cn("w-full overflow-hidden rounded-lg bg-card shadow-raised text-[13px]", className)}
    >
      <header className="flex flex-wrap items-center gap-x-4 gap-y-1 border-b border-border px-4 py-2.5">
        <h4 className="me-auto text-sm font-semibold">
          {title} <span className="font-normal text-muted-foreground tabular-nums">{ms(total)}</span>
        </h4>
        {kinds.map((k) => (
          <span key={k} className="flex items-center gap-1.5 text-muted-foreground capitalize">
            <span className="size-2.5 rounded-[3px]" style={{ background: spanColor[k] }} />
            {k}
          </span>
        ))}
      </header>
      <div className="overflow-x-auto">
        <ul className="min-w-[34rem] py-1.5">
          {rows.map(({ s, depth, kids }) => (
            <li
              key={s.id}
              className={cn(
                "flex h-9 animate-fade items-center transition-colors hover:bg-muted/70",
                picked === s.id && "bg-accent",
              )}
            >
              <span
                className="flex w-52 shrink-0 items-center gap-1 pe-2"
                style={{ paddingInlineStart: 12 + depth * 14 }}
              >
                {kids ? (
                  <button
                    type="button"
                    aria-label={`${closed.includes(s.id) ? "Expand" : "Collapse"} ${s.name}`}
                    aria-expanded={!closed.includes(s.id)}
                    onClick={() =>
                      setClosed(closed.includes(s.id) ? closed.filter((x) => x !== s.id) : [...closed, s.id])
                    }
                    className="rounded p-0.5"
                  >
                    <TbChevronRight
                      size={12}
                      className={cn(
                        "transition-[rotate] duration-220 ease-spring",
                        !closed.includes(s.id) && "rotate-90",
                      )}
                    />
                  </button>
                ) : (
                  <span className="w-4" />
                )}
                <span className="truncate">{s.name}</span>
                {s.error && <TbAlertCircle className="shrink-0 text-destructive" aria-label="Failed" />}
              </span>
              <button
                type="button"
                aria-pressed={picked === s.id}
                aria-label={`${s.name}, ${ms(s.end - s.start)}, starts at ${ms(s.start)}`}
                onClick={() => setPicked(picked === s.id ? null : s.id)}
                className="relative h-full flex-1 rounded"
              >
                <span
                  className="absolute top-2.5 h-4 min-w-1 origin-left animate-[grow-x_.36s_var(--ease-glide)_backwards] rounded-xs"
                  style={{
                    left: `${(s.start / total) * 84}%`,
                    width: `${((s.end - s.start) / total) * 84}%`,
                    background: spanColor[s.kind],
                  }}
                />
                <span
                  className="absolute top-2 animate-fade ps-1.5 text-xs text-muted-foreground tabular-nums"
                  style={{
                    animationFillMode: "backwards",
                    left: `${(s.end / total) * 84}%`,
                  }}
                >
                  {ms(s.end - s.start)}
                </span>
              </button>
            </li>
          ))}
        </ul>
      </div>
      {detail && (
        <div key={detail.id} className="grid animate-rise gap-2 border-t border-border bg-muted/40 px-4 py-3">
          {detail.error && <p className="text-destructive">{detail.error}</p>}
          <dl className="flex flex-wrap gap-x-8 gap-y-2">
            {Object.entries({ Started: ms(detail.start), Took: ms(detail.end - detail.start), ...detail.meta }).map(
              ([k, v]) => (
                <div key={k}>
                  <dt className="text-muted-foreground">{k}</dt>
                  <dd className="font-medium tabular-nums">{v}</dd>
                </div>
              ),
            )}
          </dl>
        </div>
      )}
    </section>
  );
}

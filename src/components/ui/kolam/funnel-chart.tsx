"use client";
import { cn } from "@/lib/utils";

/** How many people reach each step, and where they leave. */
export function FunnelChart({
  steps,
  title,
  format = (n) => n.toLocaleString("en-IN"),
  className,
}: {
  /** In order. The first one counts as 100%. */
  steps: { label: string; value: number }[];
  title: string;
  format?: (n: number) => string;
  className?: string;
}) {
  const top = steps[0]?.value || 1;
  const drops = steps.map((s, i) => (i && steps[i - 1].value ? 1 - s.value / steps[i - 1].value : 0));
  const worst = drops.indexOf(Math.max(...drops));
  return (
    <figure className={cn("w-full text-sm", className)}>
      <figcaption className="mb-4 font-semibold">{title}</figcaption>
      <ol className="grid">
        {steps.map((s, i) => (
          <li key={s.label}>
            {i > 0 && (
              <p className={cn("flex h-8 items-center gap-1.5 ps-3 text-[13px] text-muted-foreground", i === worst && drops[i] > 0 && "text-destructive")}>
                <span aria-hidden className="h-full w-px bg-border" />
                <span className="ps-1.5">
                  {drops[i] > 0 ? `${Math.round(drops[i] * 100)}% leave here` : "Nobody leaves here"}
                  {i === worst && drops[i] > 0 && ", the biggest drop"}
                </span>
              </p>
            )}
            <div className="mb-1 flex items-baseline justify-between gap-4">
              <span className="font-medium">{s.label}</span>
              <span className="tabular-nums">
                {format(s.value)} <span className="ps-1 text-muted-foreground">{Math.round((s.value / top) * 100)}%</span>
              </span>
            </div>
            <div aria-hidden className="h-7 rounded-sm bg-field">
              <div
                className="h-full min-w-1 origin-left animate-[grow-x_.34s_var(--ease-spring)_backwards] rounded-sm bg-(--chart-1) transition-[width] duration-280 ease-glide rtl:origin-right"
                style={{ width: `${Math.min(1, s.value / top) * 100}%`, animationDelay: `${i * 40}ms` }}
              />
            </div>
          </li>
        ))}
      </ol>
    </figure>
  );
}

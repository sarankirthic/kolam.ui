"use client";
import { type ReactNode } from "react";
import { cn } from "@/lib/utils";

export type TimelineItem = {
  id: string;
  title: ReactNode;
  /** Shown as written, such as "2 hours ago" or "12 March". */
  time?: string;
  /** Machine-readable date for the time, such as "2026-03-12". */
  dateTime?: string;
  icon?: ReactNode;
  tone?: "neutral" | "success" | "warning" | "error";
  children?: ReactNode;
};
const tones = {
  neutral: "bg-secondary text-secondary-foreground",
  success: "bg-success/15 text-success",
  warning: "bg-highlight/25 text-warning",
  error: "bg-destructive/15 text-destructive",
};

/** Events in order, joined by a line. Good for activity, order tracking and changelogs. */
export function Timeline({ items, label = "Timeline", className }: { items: TimelineItem[]; label?: string; className?: string }) {
  return (
    <ol aria-label={label} className={cn("stagger w-full text-sm", className)}>
      {items.map((item, i) => (
        <li key={item.id} className="relative flex gap-3.5 pb-6 last:pb-0">
          {i < items.length - 1 && (
            <span aria-hidden className="absolute start-3.5 top-8 bottom-1 w-px -translate-x-1/2 bg-border rtl:translate-x-1/2" />
          )}
          <span aria-hidden className={cn("grid size-7 shrink-0 place-items-center rounded-full", tones[item.tone ?? "neutral"])}>
            {item.icon ?? <span className="size-2 rounded-full bg-current" />}
          </span>
          <div className="min-w-0 flex-1 pt-1">
            <div className="flex flex-wrap items-baseline justify-between gap-x-4">
              <span className="font-medium">{item.title}</span>
              {item.time && (
                <time dateTime={item.dateTime} className="text-[13px] text-muted-foreground">
                  {item.time}
                </time>
              )}
            </div>
            {item.children && <div className="mt-1 text-muted-foreground">{item.children}</div>}
          </div>
        </li>
      ))}
    </ol>
  );
}

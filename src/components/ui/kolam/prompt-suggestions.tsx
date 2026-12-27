"use client";
import { type ReactNode, useState } from "react";
import { TbArrowUpRight, TbRefresh } from "react-icons/tb";
import { cn } from "@/lib/utils";

/** Ways to start a chat, so nobody faces an empty box. Pressing one gives you its full prompt. */
export function PromptSuggestions({
  suggestions,
  onPick,
  show = 4,
  title,
  className,
}: {
  suggestions: { title: string; prompt: string; icon?: ReactNode }[];
  onPick: (prompt: string) => void;
  /** How many at a time. A button brings the next ones when there are more. */
  show?: number;
  title?: ReactNode;
  className?: string;
}) {
  const [page, setPage] = useState(0);
  const pages = Math.ceil(suggestions.length / show);
  const now = suggestions.slice(page * show, (page + 1) * show);
  return (
    <section aria-label="Suggestions" className={cn("@container w-full text-sm", className)}>
      <div className="mb-3 flex min-h-8 items-center justify-between gap-4">
        <h3 className="text-base font-semibold">{title}</h3>
        {pages > 1 && (
          <button
            type="button"
            onClick={() => setPage((page + 1) % pages)}
            className="inline-flex h-8 items-center gap-1.5 rounded-md px-2.5 text-[13px] text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
          >
            <TbRefresh aria-hidden className="transition-[rotate] duration-300 ease-glide" style={{ rotate: `${page * 180}deg` }} />
            Show others
          </button>
        )}
      </div>
      <ul key={page} className="stagger grid gap-2.5 @md:grid-cols-2">
        {now.map((s) => (
          <li key={s.title}>
            <button
              type="button"
              onClick={() => onPick(s.prompt)}
              className="group/idea flex size-full items-start gap-3 rounded-lg bg-card p-3.5 text-start shadow-raised transition-[background-color,scale] duration-200 ease-spring hover:bg-muted active:scale-98"
            >
              {s.icon && (
                <span aria-hidden className="mt-0.5 text-lg text-muted-foreground">
                  {s.icon}
                </span>
              )}
              <span className="min-w-0 flex-1">
                <span className="block font-medium">{s.title}</span>
                <span className="mt-0.5 line-clamp-2 text-[13px] text-muted-foreground">{s.prompt}</span>
              </span>
              <TbArrowUpRight aria-hidden className="mt-0.5 shrink-0 text-muted-foreground opacity-0 transition-opacity group-hover/idea:opacity-100 group-focus-visible/idea:opacity-100" />
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}

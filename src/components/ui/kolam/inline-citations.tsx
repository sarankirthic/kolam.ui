"use client";
import { HoverPreview } from "@/components/ui/kolam/hover-preview";
import { cn } from "@/lib/utils";

export type Source = { title: string; url: string; quote?: string };
/** Write [1] or [1,3] in the text; numbers match the order of `sources`. */
export function InlineCitations({ text, sources, className }: { text: string; sources: Source[]; className?: string }) {
  const host = (u: string) => {
    try {
      return new URL(u).hostname.replace(/^www\./, "");
    } catch {
      return u;
    }
  };
  return (
    <div className={cn("w-full text-[15px] leading-7", className)}>
      <p>
        {text.split(/(\[\d+(?:\s*,\s*\d+)*\])/).map((part, i) => {
          const list = /^\[([\d,\s]+)\]$/
            .exec(part)?.[1]
            .split(",")
            .map(Number)
            .filter((n) => sources[n - 1]);
          if (!list?.length) return part;
          return (
            <HoverPreview
              key={i}
              trigger={
                <a
                  href={sources[list[0] - 1].url}
                  target="_blank"
                  rel="noreferrer"
                  aria-label={`Source ${list.join(", ")}`}
                  className="mx-0.5 inline-flex h-4.5 -translate-y-px items-center animate-pop rounded-sm bg-secondary px-1.5 text-[11px] font-semibold text-secondary-foreground tabular-nums transition-[scale,background-color,color] duration-200 ease-spring hover:scale-106 hover:bg-primary hover:text-primary-foreground"
                >
                  {list.join(", ")}
                </a>
              }
            >
              <div className="grid gap-3">
                {list.map((n) => {
                  const s = sources[n - 1];
                  return (
                    <a key={n} href={s.url} target="_blank" rel="noreferrer" className="grid animate-rise gap-0.5">
                      <span className="font-medium">{s.title}</span>
                      <span className="text-[13px] text-muted-foreground">{host(s.url)}</span>
                      {s.quote && <span className="mt-1 border-s-2 border-highlight ps-2 text-[13px]">{s.quote}</span>}
                    </a>
                  );
                })}
              </div>
            </HoverPreview>
          );
        })}
      </p>
      <ol className="stagger mt-3 grid gap-1 border-t border-border pt-3 text-[13px]">
        {sources.map((s, i) => (
          <li key={i} className="flex gap-2">
            <span className="w-4 text-muted-foreground tabular-nums">{i + 1}</span>
            <a href={s.url} target="_blank" rel="noreferrer" className="hover:underline">
              {s.title}
            </a>
            <span className="text-muted-foreground">{host(s.url)}</span>
          </li>
        ))}
      </ol>
    </div>
  );
}

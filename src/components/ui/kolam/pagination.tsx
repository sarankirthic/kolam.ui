"use client";
import { TbChevronLeft, TbChevronRight } from "react-icons/tb";
import { Button } from "@/components/ui/kolam/button";
import { Glide } from "@/lib/kolam/motion";
import { cn } from "@/lib/utils";
import { useControlled } from "@/lib/kolam/utils";

export function Pagination({
  pages,
  page,
  defaultPage = 1,
  onPageChange,
  siblings = 1,
  className,
}: {
  pages: number;
  page?: number;
  defaultPage?: number;
  onPageChange?: (p: number) => void;
  siblings?: number;
  className?: string;
}) {
  const [current, set] = useControlled(page, defaultPage, onPageChange);
  const list: (number | "gap")[] = [];
  for (let p = 1; p <= pages; p++) {
    if (
      p === 1 ||
      p === pages ||
      Math.abs(p - current) <= siblings ||
      (p === 2 && current - siblings === 3) ||
      (p === pages - 1 && current + siblings === pages - 2)
    )
      list.push(p);
    else if (list[list.length - 1] !== "gap") list.push("gap");
  }
  return (
    <nav aria-label="Pagination" className={cn("relative isolate flex items-center gap-1", className)}>
      <Glide to='[aria-current="page"]' className="rounded-md bg-card shadow-raised dark:bg-accent" />
      <Button
        variant="ghost"
        size="icon-sm"
        aria-label="Previous page"
        disabled={current <= 1}
        onClick={() => set(current - 1)}
      >
        <TbChevronLeft className="rtl:rotate-180" />
      </Button>
      {list.map((p, i) =>
        p === "gap" ? (
          <span key={`g${i}`} aria-hidden className="w-8 text-center text-muted-foreground">
            …
          </span>
        ) : (
          <Button
            key={p}
            variant="ghost"
            size="icon-sm"
            aria-label={`Page ${p}`}
            aria-current={p === current ? "page" : undefined}
            onClick={() => set(p)}
            className={cn(
              "animate-fade tabular-nums hover:bg-transparent",
              p !== current && "text-muted-foreground hover:text-foreground",
            )}
          >
            {p}
          </Button>
        ),
      )}
      <Button
        variant="ghost"
        size="icon-sm"
        aria-label="Next page"
        disabled={current >= pages}
        onClick={() => set(current + 1)}
      >
        <TbChevronRight className="rtl:rotate-180" />
      </Button>
    </nav>
  );
}

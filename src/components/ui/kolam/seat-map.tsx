"use client";
import { useMemo } from "react";
import { Roll } from "@/lib/kolam/motion";
import { cn } from "@/lib/utils";
import { useControlled } from "@/lib/kolam/utils";

export type SeatSection = { name: string; price: number; rows: string[] };
/** Rows are strings: "o" free, "x" taken, "_" aisle. Seat numbers skip aisles. */
export function SeatMap({
  sections,
  max = 6,
  currency = "INR",
  value,
  onValueChange,
  front = "Screen",
  className,
}: {
  sections: SeatSection[];
  max?: number;
  currency?: string;
  value?: string[];
  onValueChange?: (seats: string[]) => void;
  front?: string;
  className?: string;
}) {
  const [picked, set] = useControlled(value, [], onValueChange);
  const formatter = useMemo(
    () => new Intl.NumberFormat("en-IN", { style: "currency", currency, maximumFractionDigits: 0 }),
    [currency],
  );
  const money = (n: number) => formatter.format(n);
  let rowIndex = 0;
  const prices: Record<string, number> = {};
  const body = sections.map((s) => (
    <div key={s.name} className="grid gap-1.5">
      <p className="text-[13px] text-muted-foreground">
        {s.name}, {money(s.price)}
      </p>
      {s.rows.map((row) => {
        const letter = String.fromCharCode(65 + rowIndex++);
        let n = 0;
        return (
          <div key={letter} role="group" aria-label={`Row ${letter}`} className="flex items-center gap-1.5">
            <span aria-hidden className="w-4 text-xs text-muted-foreground">
              {letter}
            </span>
            {[...row].map((c, i) => {
              if (c === "_") return <span key={i} className="w-5" />;
              const id = `${letter}${++n}`,
                on = picked.includes(id),
                taken = c === "x";
              prices[id] = s.price;
              return (
                <button
                  key={i}
                  type="button"
                  aria-label={`Seat ${id}, ${taken ? "taken" : money(s.price)}`}
                  aria-pressed={on}
                  disabled={taken || (!on && picked.length >= max)}
                  onClick={() => set(on ? picked.filter((x) => x !== id) : [...picked, id])}
                  className={cn(
                    "size-7 animate-pop rounded-t-lg rounded-b-sm border text-[11px] tabular-nums transition-[background-color,color,border-color,scale,translate] duration-200 ease-spring enabled:active:scale-97",
                    taken
                      ? "border-transparent bg-muted text-transparent"
                      : on
                        ? "border-primary bg-primary text-primary-foreground"
                        : "border-input text-muted-foreground enabled:hover:border-primary enabled:hover:text-foreground disabled:opacity-50",
                  )}
                >
                  {n}
                </button>
              );
            })}
          </div>
        );
      })}
    </div>
  ));
  return (
    <div className={cn("grid w-fit max-w-full gap-4 overflow-x-auto", className)}>
      <div className="grid justify-items-center gap-1 ps-5.5">
        <span className="h-1.5 w-4/5 animate-[grow-x_.36s_var(--ease-glide)] rounded-[50%] bg-highlight shadow-[0_10px_34px_4px_color-mix(in_srgb,var(--highlight)_40%,transparent)]" />
        <span className="text-xs text-muted-foreground">{front}</span>
      </div>
      {body}
      <p aria-live="polite" className="border-t border-border pt-3 text-sm">
        {picked.length ? (
          <>
            <b className="font-semibold">{picked.join(", ")}</b> for{" "}
            <Roll className="font-semibold">{money(picked.reduce((a, id) => a + prices[id], 0))}</Roll>
          </>
        ) : (
          `Pick up to ${max} seats`
        )}
      </p>
    </div>
  );
}

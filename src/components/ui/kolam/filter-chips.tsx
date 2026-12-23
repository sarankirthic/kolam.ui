"use client";
import { type ReactNode } from "react";
import { TbCheck, TbPlus } from "react-icons/tb";
import { Button } from "@/components/ui/kolam/button";
import { Checkbox } from "@/components/ui/kolam/checkbox";
import { Popover } from "@/components/ui/kolam/popover";
import { Swap, useFlip } from "@/lib/kolam/motion";
import { cn } from "@/lib/utils";
import { useControlled } from "@/lib/kolam/utils";

export type FilterDef = { id: string; label: string; icon?: ReactNode; options: { value: string; label: string }[] };
export type FilterValue = Record<string, string[]>;
export function FilterChips({
  filters,
  value,
  defaultValue = {},
  onValueChange,
  className,
}: {
  filters: FilterDef[];
  value?: FilterValue;
  defaultValue?: FilterValue;
  onValueChange?: (v: FilterValue) => void;
  className?: string;
}) {
  const [current, set] = useControlled(value, defaultValue, onValueChange);
  const row = useFlip<HTMLDivElement>();
  const active = Object.values(current).some((v) => v.length);
  return (
    <div
      ref={row}
      role="group"
      aria-label="Filters"
      className={cn("relative flex flex-wrap items-center gap-2", className)}
    >
      {filters.map((f) => {
        const on = current[f.id] ?? [];
        const text = on.map((v) => f.options.find((o) => o.value === v)?.label).join(", ");
        return (
          <span key={f.id} data-flip={f.id} className="inline-flex">
            <Popover
              label={f.label}
              placement="bottom-start"
              className="grid min-w-44 gap-2.5 p-3"
              trigger={
                <button
                  type="button"
                  className={cn(
                    "inline-flex h-8 max-w-64 items-center gap-1.5 rounded-full px-3 text-[13px] font-medium transition-[background-color,color,scale] duration-200 ease-spring active:scale-97",
                    on.length
                      ? "bg-primary text-primary-foreground"
                      : "bg-field text-muted-foreground hover:text-foreground",
                  )}
                >
                  <Swap id={!!on.length}>{f.icon ?? (on.length ? <TbCheck size={13} /> : <TbPlus size={13} />)}</Swap>
                  {f.label}
                  {on.length > 0 && (
                    <span key={text} className="animate-fade truncate font-normal">
                      {on.length > 2 ? `${on.length} selected` : text}
                    </span>
                  )}
                </button>
              }
            >
              {f.options.map((o) => (
                <Checkbox
                  key={o.value}
                  label={o.label}
                  checked={on.includes(o.value)}
                  onChange={() =>
                    set({
                      ...current,
                      [f.id]: on.includes(o.value) ? on.filter((v) => v !== o.value) : [...on, o.value],
                    })
                  }
                />
              ))}
            </Popover>
          </span>
        );
      })}
      {active && (
        <Button variant="ghost" size="sm" className="animate-pop" onClick={() => set({})}>
          Clear filters
        </Button>
      )}
    </div>
  );
}

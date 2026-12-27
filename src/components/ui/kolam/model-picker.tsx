"use client";
import { type ReactNode, useRef } from "react";
import { TbCheck, TbChevronDown } from "react-icons/tb";
import { Badge } from "@/components/ui/kolam/badge";
import { Popover } from "@/components/ui/kolam/popover";
import { Swap } from "@/lib/kolam/motion";
import { cn } from "@/lib/utils";
import { useControlled } from "@/lib/kolam/utils";

export type ModelChoice = {
  id: string;
  name: string;
  note?: string;
  icon?: ReactNode;
  badge?: string;
  /** From 1 to 5. */
  speed?: number;
  /** From 1 to 5. */
  depth?: number;
  /** Such as "200K". */
  context?: string;
  /** Such as "$3 in, $15 out". */
  price?: string;
  disabled?: boolean;
};

const Meter = ({ label, value }: { label: string; value: number }) => (
  <span className="flex items-center gap-1.5" role="img" aria-label={`${label} ${value} of 5`}>
    <span aria-hidden>{label}</span>
    <span aria-hidden className="flex gap-0.5">
      {[1, 2, 3, 4, 5].map((n) => (
        <span key={n} className={cn("h-2.5 w-1 rounded-full", n <= value ? "bg-foreground/75" : "bg-input/70")} />
      ))}
    </span>
  </span>
);

/** Chooses which model answers, with speed, depth, context and price side by side. */
export function ModelPicker({
  models,
  value,
  defaultValue,
  onValueChange,
  label = "Model",
  className,
}: {
  models: ModelChoice[];
  value?: string;
  defaultValue?: string;
  onValueChange?: (id: string) => void;
  label?: string;
  className?: string;
}) {
  const [current, set] = useControlled(value, defaultValue ?? models[0]?.id, onValueChange);
  const list = useRef<HTMLDivElement>(null);
  const chosen = models.find((m) => m.id === current);
  return (
    <Popover
      label={label}
      placement="bottom-start"
      className="w-88 p-1.5"
      trigger={
        <button
          type="button"
          aria-label={`${label}: ${chosen?.name ?? "none"}`}
          className={cn(
            "inline-flex h-9 items-center gap-2 rounded-md px-3 text-sm font-medium transition-[background-color,scale] duration-200 ease-spring hover:bg-muted active:scale-97 aria-expanded:bg-muted",
            className,
          )}
        >
          <Swap id={current ?? ""} className="gap-2">
            {chosen?.icon}
            {chosen?.name ?? "Pick a model"}
          </Swap>
          <TbChevronDown aria-hidden className="text-muted-foreground" />
        </button>
      }
    >
      {(close) => (
        <div
          ref={list}
          role="radiogroup"
          aria-label={label}
          className="grid gap-0.5"
          onKeyDown={(e) => {
            const by = { ArrowDown: 1, ArrowUp: -1 }[e.key];
            if (!by) return;
            e.preventDefault();
            const all = [...list.current!.querySelectorAll<HTMLElement>("[role=radio]:not(:disabled)")];
            const at = all.indexOf(document.activeElement as HTMLElement);
            all[(at + by + all.length) % all.length]?.focus();
          }}
        >
          {models.map((m, i) => {
            const on = m.id === current;
            return (
              <button
                key={m.id}
                type="button"
                role="radio"
                aria-checked={on}
                // Only one can be reached with Tab, so the list opens on the current one.
                tabIndex={on || (!chosen && !i) ? 0 : -1}
                disabled={m.disabled}
                onClick={() => {
                  set(m.id);
                  close();
                }}
                className={cn(
                  "flex gap-3 rounded-sm p-2.5 text-start transition-colors duration-200 hover:bg-accent disabled:pointer-events-none disabled:opacity-45",
                  on && "bg-secondary",
                )}
              >
                {m.icon && <span className="mt-0.5 text-base">{m.icon}</span>}
                <span className="grid min-w-0 flex-1 gap-1">
                  <span className="flex items-center gap-2 font-medium">
                    {m.name}
                    {m.badge && <Badge>{m.badge}</Badge>}
                  </span>
                  {m.note && <span className="text-[13px] text-muted-foreground">{m.note}</span>}
                  <span className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted-foreground">
                    {m.speed !== undefined && <Meter label="Speed" value={m.speed} />}
                    {m.depth !== undefined && <Meter label="Depth" value={m.depth} />}
                    {m.context && <span>{m.context} context</span>}
                    {m.price && <span>{m.price}</span>}
                  </span>
                </span>
                <span className="w-4 pt-1">{on && <TbCheck aria-hidden className="animate-pop" />}</span>
              </button>
            );
          })}
        </div>
      )}
    </Popover>
  );
}

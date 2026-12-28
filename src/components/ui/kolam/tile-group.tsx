"use client";
import { type ReactNode } from "react";
import { TbCheck } from "react-icons/tb";
import { useControlled } from "@/lib/kolam/utils";
import { cn } from "@/lib/utils";

export type TileOption = { value: string; label: string; icon?: ReactNode };
/** Large tiles for quick choices on a phone. Press a chosen tile again to clear it. */
export function TileGroup({
  options,
  value,
  defaultValue = [],
  onValueChange,
  multiple,
  label,
  className,
}: {
  options: TileOption[];
  value?: string[];
  defaultValue?: string[];
  onValueChange?: (v: string[]) => void;
  multiple?: boolean;
  label: string;
  className?: string;
}) {
  const [current, set] = useControlled(value, defaultValue, onValueChange);
  return (
    <div role="group" aria-label={label} className={cn("grid w-full grid-cols-[repeat(auto-fill,minmax(5.25rem,1fr))] gap-2", className)}>
      {options.map((o) => {
        const on = current.includes(o.value);
        return (
          <button
            key={o.value}
            type="button"
            aria-pressed={on}
            onClick={() => set(on ? current.filter((v) => v !== o.value) : multiple ? [...current, o.value] : [o.value])}
            className={cn(
              "relative flex min-h-19 flex-col items-center justify-center gap-1.5 rounded-lg px-1.5 py-2.5 text-center text-[13px] leading-tight font-medium transition-[color,background-color,scale] duration-200 ease-spring active:scale-97",
              on ? "bg-primary text-primary-foreground" : "bg-field text-foreground hover:bg-accent",
            )}
          >
            {on && <TbCheck aria-hidden className="absolute top-1.5 right-1.5 animate-swap text-sm" />}
            {o.icon && <span aria-hidden className="text-[1.4rem]">{o.icon}</span>}
            {o.label}
          </button>
        );
      })}
    </div>
  );
}

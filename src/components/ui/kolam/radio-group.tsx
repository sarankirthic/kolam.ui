"use client";
import { type ReactNode, useId } from "react";
import { Glide } from "@/lib/kolam/motion";
import { cn } from "@/lib/utils";
import { useControlled } from "@/lib/kolam/utils";

export type RadioOption = { value: string; label: ReactNode; description?: ReactNode; disabled?: boolean };
export function RadioGroup({
  options,
  value,
  defaultValue = "",
  onValueChange,
  name,
  label,
  cards,
  className,
}: {
  options: RadioOption[];
  value?: string;
  defaultValue?: string;
  onValueChange?: (v: string) => void;
  name?: string;
  label: string;
  cards?: boolean;
  className?: string;
}) {
  const id = useId();
  const [current, set] = useControlled(value, defaultValue, onValueChange);
  return (
    <div
      role="radiogroup"
      aria-label={label}
      className={cn("relative isolate grid content-start", cards ? "gap-2" : "gap-3", className)}
    >
      {cards && <Glide to="label:has(:checked)" className="z-1 rounded-lg shadow-[inset_0_0_0_1.5px_var(--primary)]" />}
      {options.map((o) => (
        <label
          key={o.value}
          className={cn(
            "flex items-start gap-2.5 text-sm has-disabled:opacity-50",
            cards && "rounded-lg bg-card shadow-raised p-3 transition-colors hover:bg-muted",
          )}
        >
          <input
            type="radio"
            name={name ?? id}
            value={o.value}
            checked={current === o.value}
            disabled={o.disabled}
            onChange={() => set(o.value)}
            className="mt-0.5 size-4 shrink-0 appearance-none rounded-full border border-input bg-field transition-[border-width,scale] duration-220 ease-spring active:scale-97 checked:border-[5px] checked:border-primary"
          />
          <span>
            <span className="font-medium">{o.label}</span>
            {o.description && <span className="block text-[13px] text-muted-foreground">{o.description}</span>}
          </span>
        </label>
      ))}
    </div>
  );
}

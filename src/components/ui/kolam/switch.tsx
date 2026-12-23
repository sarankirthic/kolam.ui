"use client";
import { type ReactNode, useId } from "react";
import { cn } from "@/lib/utils";
import { useControlled } from "@/lib/kolam/utils";

export function Switch({
  checked,
  defaultChecked = false,
  onCheckedChange,
  label,
  disabled,
  name,
  className,
}: {
  checked?: boolean;
  defaultChecked?: boolean;
  onCheckedChange?: (v: boolean) => void;
  label: ReactNode;
  disabled?: boolean;
  name?: string;
  className?: string;
}) {
  const id = useId();
  const [on, set] = useControlled(checked, defaultChecked, onCheckedChange);
  return (
    <span className={cn("inline-flex animate-fade items-center gap-2.5 text-sm", disabled && "opacity-50", className)}>
      <button
        type="button"
        role="switch"
        aria-checked={on}
        aria-labelledby={id}
        disabled={disabled}
        onClick={() => set(!on)}
        className={cn(
          "relative h-5 w-9 shrink-0 rounded-full shadow-[inset_0_1px_2px_rgb(0_0_0/.15)] transition-colors duration-200",
          on ? "bg-primary" : "bg-input",
        )}
      >
        <span
          className={cn(
            "absolute start-0.5 top-0.5 size-4 rounded-full bg-white shadow-sm transition-[translate] duration-240 ease-spring",
            on && "dark:bg-primary-foreground",
            on && "translate-x-4 rtl:-translate-x-4",
          )}
        />
      </button>
      <span id={id} className="font-medium" onClick={() => !disabled && set(!on)}>
        {label}
      </span>
      {name && <input type="hidden" name={name} value={on ? "on" : "off"} />}
    </span>
  );
}

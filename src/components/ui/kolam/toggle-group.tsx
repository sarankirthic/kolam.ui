"use client";
import { type ReactNode } from "react";
import { Glide } from "@/lib/kolam/motion";
import { cn } from "@/lib/utils";
import { useControlled } from "@/lib/kolam/utils";

export type ToggleOption = { value: string; label: string; icon?: ReactNode };
/** Pick one, or several with `multiple`. Icon-only options keep their label for screen readers. */
export function ToggleGroup({
  options,
  value,
  defaultValue = [],
  onValueChange,
  multiple,
  label,
  iconOnly,
  className,
}: {
  options: ToggleOption[];
  value?: string[];
  defaultValue?: string[];
  onValueChange?: (v: string[]) => void;
  multiple?: boolean;
  label: string;
  iconOnly?: boolean;
  className?: string;
}) {
  const [current, set] = useControlled(value, defaultValue, onValueChange);
  return (
    <div
      role="group"
      aria-label={label}
      className={cn(
        "relative isolate inline-flex rounded-md bg-field p-1 shadow-[inset_0_1px_2px_rgb(0_0_0/.08)]",
        className,
      )}
    >
      {!multiple && <Glide to='[aria-pressed="true"]' className="rounded-sm bg-card shadow-raised dark:bg-accent" />}
      {options.map((o) => {
        const on = current.includes(o.value);
        return (
          <button
            key={o.value}
            type="button"
            aria-pressed={on}
            aria-label={iconOnly ? o.label : undefined}
            title={iconOnly ? o.label : undefined}
            onClick={() =>
              set(multiple ? (on ? current.filter((v) => v !== o.value) : [...current, o.value]) : [o.value])
            }
            className={cn(
              "inline-flex h-7.5 items-center gap-1.5 rounded-sm px-2.5 text-[13px] font-medium transition-[color,background-color,scale] duration-200 ease-spring active:scale-97",
              on
                ? cn("text-foreground", multiple && "bg-card shadow-raised dark:bg-accent [&_svg]:animate-swap")
                : "text-muted-foreground hover:text-foreground",
            )}
          >
            {o.icon}
            {!iconOnly && o.label}
          </button>
        );
      })}
    </div>
  );
}

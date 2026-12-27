"use client";
import { type ReactNode, useId } from "react";
import { cn } from "@/lib/utils";
import { useControlled } from "@/lib/kolam/utils";

export type VariantOption = {
  id: string;
  /** Such as "Size" or "Color". */
  label: string;
  /** `color` draws a swatch in place of the text. */
  values: { value: string; label: string; color?: string }[];
};

/** Choose the size, color and so on of a product. Choices that are sold out together are struck through. */
export function VariantPicker({
  options,
  value,
  defaultValue = {},
  onValueChange,
  available = () => true,
  children,
  className,
}: {
  options: VariantOption[];
  /** The chosen value for each option id. */
  value?: Record<string, string>;
  defaultValue?: Record<string, string>;
  onValueChange?: (v: Record<string, string>) => void;
  /** Says whether a set of choices can be bought. Called with each value in turn beside the current ones. */
  available?: (choice: Record<string, string>) => boolean;
  children?: ReactNode;
  className?: string;
}) {
  const name = useId();
  const [chosen, set] = useControlled(value, defaultValue, onValueChange);
  return (
    <div className={cn("grid w-full gap-5 text-sm", className)}>
      {options.map((o) => (
        <fieldset key={o.id}>
          <legend className="mb-2.5">
            <span className="font-medium">{o.label}</span>
            <span className="ps-2 text-muted-foreground">{o.values.find((v) => v.value === chosen[o.id])?.label}</span>
          </legend>
          <div className="flex flex-wrap gap-2.5">
            {o.values.map((v) => {
              const can = available({ ...chosen, [o.id]: v.value });
              return (
                <label key={v.value} title={can ? v.label : `${v.label}, sold out`} className="relative">
                  {/* Still selectable when sold out, so people can change another option to suit. */}
                  <input
                    type="radio"
                    name={`${name}${o.id}`}
                    checked={chosen[o.id] === v.value}
                    aria-label={can ? v.label : `${v.label}, sold out`}
                    onChange={() => set({ ...chosen, [o.id]: v.value })}
                    className="peer absolute inset-0 size-full cursor-pointer opacity-0"
                  />
                  <span
                    className={cn(
                      "relative grid place-items-center overflow-hidden outline-offset-3 transition-[box-shadow,scale,background-color,color] duration-200 ease-spring peer-focus-visible:outline-2 peer-focus-visible:outline-ring peer-active:scale-95",
                      v.color
                        ? "size-9 rounded-full shadow-[inset_0_0_0_1px_var(--edge)] ring-offset-3 ring-offset-background peer-checked:ring-2 peer-checked:ring-primary"
                        : "h-10 min-w-12 rounded-md bg-card px-3.5 font-medium shadow-raised peer-checked:bg-primary peer-checked:text-primary-foreground",
                      !can && "opacity-45",
                    )}
                    style={{ background: v.color }}
                  >
                    {!v.color && v.label}
                    {!can && <span aria-hidden className="absolute top-1/2 left-1/2 h-px w-[140%] -translate-1/2 -rotate-35 bg-current" />}
                  </span>
                </label>
              );
            })}
          </div>
        </fieldset>
      ))}
      {children}
    </div>
  );
}

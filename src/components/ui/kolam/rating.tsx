"use client";
import { useId, useState } from "react";
import { TbStarFilled } from "react-icons/tb";
import { cn } from "@/lib/utils";
import { useControlled } from "@/lib/kolam/utils";

/** Star rating built on radio buttons, so arrow keys and forms work. Set `readOnly` to show a score. */
export function Rating({
  value,
  defaultValue = 0,
  onValueChange,
  max = 5,
  half,
  readOnly,
  label = "Rating",
  name,
  size = 26,
  className,
}: {
  value?: number;
  defaultValue?: number;
  onValueChange?: (v: number) => void;
  max?: number;
  /** Allows half stars. */
  half?: boolean;
  readOnly?: boolean;
  label?: string;
  name?: string;
  size?: number;
  className?: string;
}) {
  const own = useId();
  const [current, set] = useControlled(value, defaultValue, onValueChange);
  const [hover, setHover] = useState<number | null>(null);
  const shown = hover ?? current;
  const stars = Array.from({ length: max }, (_, i) => {
    const fill = Math.min(1, Math.max(0, shown - i));
    return (
      <span key={i} className="relative block" style={{ width: size, height: size }}>
        <TbStarFilled aria-hidden className="size-full text-input/70" />
        <span
          aria-hidden
          className="absolute inset-y-0 start-0 overflow-hidden text-highlight transition-[width] duration-200 ease-spring"
          style={{ width: `${fill * 100}%` }}
        >
          <TbStarFilled className="block" style={{ width: size, height: size }} />
        </span>
        {!readOnly &&
          (half ? [0.5, 1] : [1]).map((part) => {
            const v = i + part;
            return (
              <input
                key={part}
                type="radio"
                name={name ?? own}
                value={v}
                checked={current === v}
                aria-label={`${v} ${v === 1 ? "star" : "stars"}`}
                onChange={() => set(v)}
                onPointerEnter={(e) => e.pointerType === "mouse" && setHover(v)}
                className={cn(
                  "absolute inset-y-0 z-1 m-0 cursor-pointer appearance-none rounded-sm bg-transparent",
                  !half ? "inset-x-0" : part === 1 ? "end-0 w-1/2" : "start-0 w-1/2",
                )}
              />
            );
          })}
      </span>
    );
  });
  if (readOnly)
    return (
      <span role="img" aria-label={`${label}: ${current} out of ${max}`} className={cn("inline-flex gap-1", className)}>
        {stars}
      </span>
    );
  return (
    <fieldset className={cn("inline-flex gap-1", className)} onPointerLeave={() => setHover(null)}>
      <legend className="sr-only">{label}</legend>
      {stars}
    </fieldset>
  );
}

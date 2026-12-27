"use client";
import { useEffect, useRef, useState } from "react";
import { TbMinus, TbPlus } from "react-icons/tb";
import { fieldClass } from "@/components/ui/kolam/input";
import { cn } from "@/lib/utils";
import { clamp, useControlled } from "@/lib/kolam/utils";

/** A number with step buttons. Type it, hold a button, or use the arrow keys. */
export function NumberInput({
  value,
  defaultValue = 0,
  onValueChange,
  min = -Infinity,
  max = Infinity,
  step = 1,
  label,
  name,
  id,
  disabled,
  className,
  ...aria
}: {
  value?: number;
  defaultValue?: number;
  onValueChange?: (v: number) => void;
  min?: number;
  max?: number;
  step?: number;
  /** Read out by screen readers. Leave it out inside a Field, which has its own label. */
  label?: string;
  name?: string;
  id?: string;
  disabled?: boolean;
  required?: boolean;
  className?: string;
  "aria-invalid"?: true;
  "aria-describedby"?: string;
}) {
  const [current, set] = useControlled(value, defaultValue, onValueChange);
  // What is being typed, kept apart so "1." or an empty field can exist for a moment.
  const [draft, setDraft] = useState<string | null>(null);
  const latest = useRef(current);
  latest.current = current;
  const timer = useRef(0);
  const stop = () => window.clearTimeout(timer.current);
  useEffect(() => stop, []);

  const to = (n: number) => {
    // Rounding hides sums such as 0.1 + 0.2 = 0.30000000000000004.
    const next = clamp(Number(n.toFixed(6)), min, max);
    setDraft(null);
    if (next !== latest.current) set((latest.current = next));
  };
  const hold = (by: number, wait = 400) => {
    to(latest.current + by);
    timer.current = window.setTimeout(() => hold(by, Math.max(40, wait * 0.7)), wait);
  };
  const commit = () => {
    if (draft === null) return;
    const n = Number(draft);
    if (draft.trim() && Number.isFinite(n)) to(n);
    else setDraft(null);
  };
  const stepper = (by: number) => {
    const off = disabled || (by < 0 ? current <= min : current >= max);
    return (
      <button
        type="button"
        tabIndex={-1}
        aria-label={by < 0 ? "Decrease" : "Increase"}
        disabled={off}
        onPointerDown={(e) => {
          if (e.button) return;
          stop();
          hold(by);
        }}
        onPointerUp={stop}
        onPointerLeave={stop}
        onPointerCancel={stop}
        // Pointer presses are handled above. This is for assistive tech, which only clicks.
        onClick={(e) => e.detail === 0 && to(current + by)}
        className="grid w-9 shrink-0 touch-manipulation place-items-center text-muted-foreground transition-[color,background-color] duration-200 select-none hover:bg-accent hover:text-foreground disabled:pointer-events-none disabled:opacity-35"
      >
        {by < 0 ? <TbMinus /> : <TbPlus />}
      </button>
    );
  };
  return (
    <span
      className={cn(
        fieldClass,
        "inline-flex h-9.5 w-36 overflow-hidden focus-within:border-ring focus-within:shadow-[0_0_0_4px_color-mix(in_srgb,var(--ring)_24%,transparent)]",
        disabled && "opacity-50",
        aria["aria-invalid"] && "border-destructive",
        className,
      )}
    >
      {stepper(-step)}
      <input
        id={id}
        name={name}
        role="spinbutton"
        inputMode="decimal"
        autoComplete="off"
        aria-label={label}
        aria-valuenow={current}
        aria-valuemin={Number.isFinite(min) ? min : undefined}
        aria-valuemax={Number.isFinite(max) ? max : undefined}
        aria-invalid={aria["aria-invalid"]}
        aria-describedby={aria["aria-describedby"]}
        disabled={disabled}
        value={draft ?? current}
        onChange={(e) => setDraft(e.target.value)}
        onBlur={commit}
        onKeyDown={(e) => {
          const by = { ArrowUp: step, ArrowDown: -step, PageUp: step * 10, PageDown: -step * 10 }[e.key];
          if (by) {
            e.preventDefault();
            const typed = Number(draft ?? current);
            to((Number.isFinite(typed) ? typed : current) + by);
          } else if (e.key === "Home" && Number.isFinite(min)) {
            e.preventDefault();
            to(min);
          } else if (e.key === "End" && Number.isFinite(max)) {
            e.preventDefault();
            to(max);
          } else if (e.key === "Enter") commit();
        }}
        className="w-full min-w-0 bg-transparent text-center tabular-nums outline-none"
      />
      {stepper(step)}
    </span>
  );
}

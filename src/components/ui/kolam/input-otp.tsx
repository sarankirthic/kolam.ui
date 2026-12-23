"use client";
import { Fragment, useState } from "react";
import { Glide } from "@/lib/kolam/motion";
import { cn } from "@/lib/utils";
import { useControlled } from "@/lib/kolam/utils";

/** One real input under the drawn slots, so paste, autofill and screen readers work normally. */
export function InputOTP({
  length = 6,
  groupEvery = 3,
  value,
  defaultValue = "",
  onValueChange,
  onComplete,
  invalid,
  label = "One-time code",
  name,
  className,
}: {
  length?: number;
  groupEvery?: number;
  value?: string;
  defaultValue?: string;
  onValueChange?: (v: string) => void;
  onComplete?: (v: string) => void;
  invalid?: boolean;
  label?: string;
  name?: string;
  className?: string;
}) {
  const [code, set] = useControlled(value, defaultValue, onValueChange);
  const [focused, setFocused] = useState(false);
  return (
    <div className={cn("relative isolate inline-flex items-center gap-2", invalid && "animate-shake", className)}>
      {focused && (
        <Glide
          to="[data-here]"
          className="z-1 rounded-lg shadow-[0_0_0_2px_var(--ring),0_0_0_7px_color-mix(in_srgb,var(--ring)_22%,transparent)]"
        />
      )}
      {Array.from({ length }, (_, i) => (
        <Fragment key={i}>
          {i > 0 && i % groupEvery === 0 && <span aria-hidden className="h-0.5 w-2 rounded bg-input" />}
          <span
            aria-hidden
            data-here={i === Math.min(code.length, length - 1) || undefined}
            className={cn(
              "grid h-14 w-12 animate-pop place-items-center overflow-hidden rounded-lg border bg-field text-2xl font-semibold tabular-nums transition-colors duration-200",
              invalid
                ? "border-destructive text-destructive"
                : code.length === length
                  ? "animate-[otp-wave_.25s_var(--ease-glide)_backwards] border-success bg-success/10 text-success"
                  : code[i]
                    ? "border-input"
                    : "border-border",
            )}
          >
            {code[i] ? (
              <span key={code[i]} className="animate-[digit-in_.20s_var(--ease-spring)]">
                {code[i]}
              </span>
            ) : focused && i === code.length ? (
              <span className="h-5 w-px animate-caret bg-foreground" />
            ) : null}
          </span>
        </Fragment>
      ))}
      <input
        name={name}
        aria-label={label}
        aria-invalid={invalid || undefined}
        inputMode="numeric"
        autoComplete="one-time-code"
        value={code}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        onChange={(e) => {
          const next = e.target.value.replace(/\D/g, "").slice(0, length);
          set(next);
          if (next.length === length && next !== code) onComplete?.(next);
        }}
        onSelect={(e) => {
          const el = e.currentTarget;
          if (el.selectionStart !== el.value.length && el.selectionStart === el.selectionEnd)
            el.setSelectionRange(el.value.length, el.value.length);
        }}
        className="absolute inset-0 cursor-text opacity-0"
      />
    </div>
  );
}

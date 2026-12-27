"use client";
import { type ComponentProps, useLayoutEffect, useRef, useState } from "react";
import { Input } from "@/components/ui/kolam/input";
import { cn } from "@/lib/utils";
import { useControlled } from "@/lib/kolam/utils";

const ones =
  "zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen".split(
    " ",
  );
const tens = "- - twenty thirty forty fifty sixty seventy eighty ninety".split(" ");
/** Whole numbers in the Indian system: lakh and crore, not million. */
function words(n: number): string {
  if (n < 20) return ones[n];
  if (n < 100) return tens[Math.floor(n / 10)] + (n % 10 ? `-${ones[n % 10]}` : "");
  for (const [size, name] of [
    [1e7, "crore"],
    [1e5, "lakh"],
    [1e3, "thousand"],
    [100, "hundred"],
  ] as const)
    if (n >= size) return `${words(Math.floor(n / size))} ${name}${n % size ? ` ${words(n % size)}` : ""}`;
  return "";
}
/** 125000.5 becomes "One lakh twenty-five thousand rupees and fifty paise". */
export function rupeesInWords(amount: number) {
  const paise = Math.round(amount * 100),
    whole = Math.floor(paise / 100),
    rest = paise % 100;
  const parts = [
    (whole || !rest) && `${words(whole)} ${whole === 1 ? "rupee" : "rupees"}`,
    rest && `${words(rest)} ${rest === 1 ? "paisa" : "paise"}`,
  ].filter(Boolean);
  const text = parts.join(" and ");
  return text[0].toUpperCase() + text.slice(1);
}

/** Commas after the first three digits, then every two: 12,34,567. */
const group = (digits: string) => digits.replace(/(\d)(?=(\d\d)+\d$)/g, "$1,");
/** Keeps up to 11 digits and two decimals from anything typed or pasted. */
const tidy = (text: string) => {
  const [whole, ...rest] = text.replace(/[^\d.]/g, "").split(".");
  const digits = whole.replace(/^0+(?=\d)/, "").slice(0, 11);
  return rest.length ? `${group(digits || "0")}.${rest.join("").slice(0, 2)}` : group(digits);
};

/** An amount in rupees, with lakh and crore commas as you type and the amount in words below. */
export function RupeeInput({
  value,
  defaultValue = null,
  onValueChange,
  inWords = true,
  name,
  className,
  ...props
}: Omit<ComponentProps<typeof Input>, "value" | "defaultValue" | "onChange" | "type" | "start"> & {
  value?: number | null;
  defaultValue?: number | null;
  /** Gives the amount in rupees, or null when the field is empty. */
  onValueChange?: (amount: number | null) => void;
  /** Writes the amount out below the field. */
  inWords?: boolean;
}) {
  const [amount, set] = useControlled<number | null>(value, defaultValue, onValueChange);
  const [text, setText] = useState(() => (amount === null ? "" : tidy(String(amount))));
  const read = (t: string) => (t ? Number(t.replaceAll(",", "")) : null);
  // Follow changes from outside, but leave "12." alone while it is being typed.
  const shown = read(text) === amount ? text : amount === null ? "" : tidy(String(amount));
  const field = useRef<HTMLInputElement>(null);
  const caret = useRef<number | null>(null);
  useLayoutEffect(() => {
    if (caret.current === null) return;
    // Commas move as digits are added, so put the cursor back after the same digit.
    let at = 0;
    for (let left = caret.current; left > 0 && at < shown.length; at++) if (shown[at] !== ",") left--;
    field.current?.setSelectionRange(at, at);
    caret.current = null;
  });
  return (
    <div className={cn("grid w-full gap-1.5", className)}>
      <Input
        inputMode="decimal"
        autoComplete="off"
        placeholder="0"
        {...props}
        ref={field}
        start="₹"
        className="tabular-nums"
        value={shown}
        onChange={(e) => {
          const el = e.target;
          caret.current = el.value.slice(0, el.selectionStart ?? undefined).replace(/[^\d.]/g, "").length;
          const next = tidy(el.value);
          setText(next);
          set(read(next));
        }}
      />
      {name && <input type="hidden" name={name} value={amount ?? ""} />}
      {inWords && (
        <p aria-live="polite" className="min-h-5 text-[13px] text-muted-foreground">
          {amount !== null && rupeesInWords(amount)}
        </p>
      )}
    </div>
  );
}

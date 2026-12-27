"use client";
import { type ComponentProps, useMemo, useState } from "react";
import { TbCalendar } from "react-icons/tb";
import { Button } from "@/components/ui/kolam/button";
import { Calendar, type DateRange } from "@/components/ui/kolam/calendar";
import { fieldClass } from "@/components/ui/kolam/input";
import { Popover } from "@/components/ui/kolam/popover";
import { cn } from "@/lib/utils";
import { useControlled } from "@/lib/kolam/utils";

/** Local year-month-day, so the date never shifts with the time zone. */
const iso = (d?: Date) =>
  d ? [d.getFullYear(), d.getMonth() + 1, d.getDate()].map((n) => String(n).padStart(2, "0")).join("-") : "";

/** A field that opens the calendar. With `range`, it takes a start and an end. */
export function DatePicker({
  value,
  defaultValue,
  onValueChange,
  range,
  rangeValue,
  onRangeChange,
  placeholder = range ? "Pick dates" : "Pick a date",
  clearable,
  label,
  name,
  id,
  disabled,
  required: _,
  className,
  min,
  max,
  isDisabled,
  weekStartsOn,
  locale,
  ...aria
}: Pick<ComponentProps<typeof Calendar>, "min" | "max" | "isDisabled" | "weekStartsOn" | "locale"> & {
  value?: Date | null;
  defaultValue?: Date;
  onValueChange?: (d: Date | null) => void;
  range?: boolean;
  rangeValue?: DateRange | null;
  onRangeChange?: (r: DateRange | null) => void;
  placeholder?: string;
  /** Adds a button that empties the field. */
  clearable?: boolean;
  label?: string;
  /** Adds hidden inputs with the date as 2026-01-31. A range uses name-from and name-to. */
  name?: string;
  id?: string;
  disabled?: boolean;
  required?: boolean;
  className?: string;
  "aria-invalid"?: true;
  "aria-describedby"?: string;
}) {
  const [open, setOpen] = useState(false);
  const [date, setDate] = useControlled<Date | null>(value, defaultValue ?? null, onValueChange);
  const [span, setSpan] = useControlled<DateRange | null>(rangeValue, null, onRangeChange);
  const format = useMemo(() => new Intl.DateTimeFormat(locale, { dateStyle: "medium" }), [locale]);
  const text = range
    ? span && `${format.format(span.from)} – ${span.to ? format.format(span.to) : "…"}`
    : date && format.format(date);
  return (
    <>
      <Popover
        open={open}
        onOpenChange={setOpen}
        placement="bottom-start"
        label={label ?? placeholder}
        className="p-0"
        trigger={
          <button
            type="button"
            id={id}
            disabled={disabled}
            aria-label={label ? `${label}: ${text ?? placeholder}` : undefined}
            {...aria}
            className={cn(fieldClass, "flex h-9.5 items-center gap-2.5 px-3 text-start", className)}
          >
            <TbCalendar aria-hidden className="shrink-0 text-base text-muted-foreground" />
            <span className={cn("truncate tabular-nums", !text && "text-muted-foreground")}>{text ?? placeholder}</span>
          </button>
        }
      >
        {(close) => (
          <>
            <Calendar
              {...{ min, max, isDisabled, weekStartsOn, locale }}
              className="bg-transparent shadow-none"
              {...(range
                ? {
                    range: span ?? true,
                    onRangeChange: (r) => {
                      setSpan(r);
                      if (r.to) close();
                    },
                  }
                : {
                    value: date ?? undefined,
                    onValueChange: (d) => {
                      setDate(d);
                      close();
                    },
                  })}
            />
            {clearable && text && (
              <div className="border-t border-border p-2 text-end">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => {
                    if (range) setSpan(null);
                    else setDate(null);
                    close();
                  }}
                >
                  Clear
                </Button>
              </div>
            )}
          </>
        )}
      </Popover>
      {name && !range && <input type="hidden" name={name} value={iso(date ?? undefined)} />}
      {name && range && (
        <>
          <input type="hidden" name={`${name}-from`} value={iso(span?.from)} />
          <input type="hidden" name={`${name}-to`} value={iso(span?.to)} />
        </>
      )}
    </>
  );
}

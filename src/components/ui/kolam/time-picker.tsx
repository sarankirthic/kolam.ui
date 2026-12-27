"use client";
import { useEffect, useId, useMemo, useRef, useState } from "react";
import { FloatingPortal } from "@floating-ui/react";
import { TbClock } from "react-icons/tb";
import { Input } from "@/components/ui/kolam/input";
import { popupClass, PopupTree, usePopup, usePopupMotion } from "@/lib/kolam/floating";
import { Glide } from "@/lib/kolam/motion";
import { cn } from "@/lib/utils";
import { useControlled, useOptionNav } from "@/lib/kolam/utils";

const pad = (n: number) => String(n).padStart(2, "0");
const minutes = (t: string) => Number(t.slice(0, 2)) * 60 + Number(t.slice(3));

/** Reads "9", "930", "9:30 pm" or "21.30" as 24-hour "HH:MM". Gives null when it makes no sense. */
export function parseTime(text: string): string | null {
  const m = text
    .trim()
    .toLowerCase()
    .match(/^(\d{1,2})(?:[:. ]?(\d{2}))?\s*([ap])?\.?(?:m\.?)?$/);
  if (!m) return null;
  let hour = Number(m[1]);
  const minute = Number(m[2] ?? 0);
  if (m[3]) {
    if (hour < 1 || hour > 12) return null;
    hour = (hour % 12) + (m[3] === "p" ? 12 : 0);
  }
  return hour > 23 || minute > 59 ? null : `${pad(hour)}:${pad(minute)}`;
}

type TimeProps = {
  /** 24-hour time, such as "14:30". Empty when nothing is chosen. */
  value?: string;
  defaultValue?: string;
  onValueChange?: (time: string) => void;
  /** Earliest and latest time, as "HH:MM". */
  min?: string;
  max?: string;
  /** Minutes between the times in the list. Any time in between can still be typed. */
  step?: number;
  hour12?: boolean;
  label?: string;
  placeholder?: string;
  name?: string;
  id?: string;
  disabled?: boolean;
  required?: boolean;
  className?: string;
  "aria-invalid"?: true;
  "aria-describedby"?: string;
};

/** Type a time any way you like, or pick one from the list. */
export function TimePicker(props: TimeProps) {
  return (
    <PopupTree>
      <TimeInner {...props} />
    </PopupTree>
  );
}
function TimeInner({
  value,
  defaultValue = "",
  onValueChange,
  min = "00:00",
  max = "23:59",
  step = 30,
  hour12 = true,
  label,
  placeholder,
  name,
  id,
  disabled,
  className,
  ...aria
}: TimeProps) {
  const list = useId();
  const [time, set] = useControlled(value, defaultValue, onValueChange);
  const [draft, setDraft] = useState<string | null>(null);
  const [open, setOpen] = useState(false);
  const panelRef = useRef<HTMLDivElement>(null);
  const show = (t: string) => {
    if (!t || !hour12) return t;
    const h = Number(t.slice(0, 2));
    return `${h % 12 || 12}:${t.slice(3)} ${h < 12 ? "am" : "pm"}`;
  };
  const slots = useMemo(() => {
    const out: string[] = [];
    for (let m = minutes(min); m <= minutes(max); m += Math.max(1, step)) out.push(`${pad(Math.floor(m / 60))}:${pad(m % 60)}`);
    return out;
  }, [min, max, step]);
  const pick = (i: number) => {
    set(slots[i]);
    setDraft(null);
    setOpen(false);
  };
  const nav = useOptionNav(slots.length, pick);
  const near = (t: string) => {
    const i = slots.findIndex((s) => s >= t);
    nav.setActive(i < 0 ? slots.length - 1 : i);
  };
  const commit = () => {
    if (draft === null) return;
    const t = parseTime(draft);
    if (!draft.trim()) set("");
    else if (t && t >= min && t <= max) set(t);
    setDraft(null);
  };
  const start = () => {
    if (disabled || open) return;
    near(time || "09:00");
    setOpen(true);
  };
  const { refs, floatingStyles, context } = usePopup({ open, onOpenChange: setOpen, matchWidth: true });
  const { isMounted, panel } = usePopupMotion(context);
  useEffect(() => {
    if (!open) return;
    // Wait a frame, because the list only scrolls once the popup has its height.
    const frame = requestAnimationFrame(() =>
      panelRef.current?.querySelector("[data-active]")?.scrollIntoView({ block: "nearest" }),
    );
    return () => cancelAnimationFrame(frame);
  }, [open, isMounted, nav.active]);
  return (
    <div ref={refs.setReference} className={cn("w-full", className)}>
      <Input
        id={id}
        role="combobox"
        aria-label={label}
        aria-expanded={open}
        aria-controls={open ? list : undefined}
        aria-activedescendant={open ? `${list}-${nav.active}` : undefined}
        {...aria}
        autoComplete="off"
        disabled={disabled}
        placeholder={placeholder ?? show(min > "09:30" ? min : "09:30")}
        start={<TbClock />}
        value={draft ?? show(time)}
        onFocus={start}
        onClick={start}
        onBlur={() => {
          commit();
          setOpen(false);
        }}
        onChange={(e) => {
          setDraft(e.target.value);
          setOpen(true);
          const t = parseTime(e.target.value);
          if (t) near(t);
        }}
        onKeyDown={(e) => {
          if (e.key === "Enter" && draft !== null) {
            e.preventDefault();
            commit();
            setOpen(false);
          } else if (e.key === "Escape" && open) {
            e.stopPropagation();
            setDraft(null);
            setOpen(false);
          } else if (!open && e.key === "ArrowDown") {
            e.preventDefault();
            start();
          } else if (open) {
            if (e.key.startsWith("Arrow")) setDraft(null);
            nav.onKeyDown(e);
          }
        }}
      />
      {name && <input type="hidden" name={name} value={time} />}
      {isMounted && (
        <FloatingPortal>
          <div ref={refs.setFloating} style={floatingStyles} className="z-50">
            <div {...panel} ref={panelRef} className={cn(popupClass, "max-h-[min(15rem,var(--popup-max-h))] overflow-y-auto p-1.5 text-sm")}>
              <div id={list} role="listbox" aria-label={label ?? "Times"} className="relative isolate">
                <Glide to="[data-active]" className="rounded-sm bg-accent" />
                {slots.map((s, i) => (
                  <div
                    key={s}
                    id={`${list}-${i}`}
                    role="option"
                    aria-selected={s === time}
                    data-active={i === nav.active || undefined}
                    onPointerDown={(e) => e.preventDefault()}
                    onPointerMove={() => i !== nav.active && nav.setActive(i)}
                    onClick={() => pick(i)}
                    className={cn("flex h-8.5 cursor-pointer items-center rounded-sm px-2.5 tabular-nums", s === time && "font-semibold")}
                  >
                    {show(s)}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </FloatingPortal>
      )}
    </div>
  );
}

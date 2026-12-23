"use client";
import { type KeyboardEvent, type ReactNode, useId, useRef } from "react";
import { Glide } from "@/lib/kolam/motion";
import { cn } from "@/lib/utils";
import { useControlled } from "@/lib/kolam/utils";

export function Tabs({
  tabs,
  value,
  defaultValue,
  onValueChange,
  label,
  className,
}: {
  tabs: { value: string; label: ReactNode; content: ReactNode; disabled?: boolean }[];
  value?: string;
  defaultValue?: string;
  onValueChange?: (v: string) => void;
  label: string;
  className?: string;
}) {
  const id = useId();
  const [current, set] = useControlled(value, defaultValue ?? tabs[0].value, onValueChange);
  const list = useRef<HTMLDivElement>(null);
  const last = useRef(current);
  const way = useRef("animate-next");
  if (last.current !== current) {
    const at = (v: string) => tabs.findIndex((t) => t.value === v);
    way.current = at(current) > at(last.current) ? "animate-next" : "animate-prev";
    last.current = current;
  }
  const move = (e: KeyboardEvent) => {
    const on = tabs.filter((t) => !t.disabled),
      i = on.findIndex((t) => t.value === current);
    const next =
      e.key === "ArrowRight"
        ? (i + 1) % on.length
        : e.key === "ArrowLeft"
          ? (i - 1 + on.length) % on.length
          : e.key === "Home"
            ? 0
            : e.key === "End"
              ? on.length - 1
              : -1;
    if (next < 0) return;
    e.preventDefault();
    set(on[next].value);
    document.getElementById(`${id}-t-${on[next].value}`)?.focus();
  };
  return (
    <div className={cn("w-full", className)}>
      <div
        ref={list}
        role="tablist"
        aria-label={label}
        onKeyDown={move}
        className="relative isolate flex gap-1 overflow-x-auto border-b border-border"
      >
        {tabs.map((t) => (
          <button
            key={t.value}
            id={`${id}-t-${t.value}`}
            type="button"
            role="tab"
            aria-selected={t.value === current}
            aria-controls={`${id}-p-${t.value}`}
            tabIndex={t.value === current ? 0 : -1}
            disabled={t.disabled}
            onClick={() => set(t.value)}
            className={cn(
              "px-3 py-2.5 text-sm font-medium whitespace-nowrap transition-colors -outline-offset-2! disabled:opacity-40",
              t.value === current ? "text-foreground" : "text-muted-foreground hover:text-foreground",
            )}
          >
            {t.label}
          </button>
        ))}
        <Glide
          to='[aria-selected="true"]'
          className="after:absolute after:inset-x-0 after:bottom-0 after:h-0.5 after:rounded-full after:bg-primary"
        />
      </div>
      {tabs.map((t) => (
        <div
          key={t.value}
          role="tabpanel"
          id={`${id}-p-${t.value}`}
          aria-labelledby={`${id}-t-${t.value}`}
          hidden={t.value !== current}
          className={cn("pt-4 text-sm", way.current)}
        >
          {t.content}
        </div>
      ))}
    </div>
  );
}

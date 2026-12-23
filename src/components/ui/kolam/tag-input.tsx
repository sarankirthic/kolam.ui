"use client";
import { useRef, useState } from "react";
import { TbX } from "react-icons/tb";
import { leave, useFlip } from "@/lib/kolam/motion";
import { cn } from "@/lib/utils";
import { useControlled } from "@/lib/kolam/utils";

/** Enter or comma adds a tag. Backspace in an empty field removes the last one. */
export function TagInput({
  value,
  defaultValue = [],
  onValueChange,
  placeholder = "Add a tag",
  label,
  max,
  className,
}: {
  value?: string[];
  defaultValue?: string[];
  onValueChange?: (v: string[]) => void;
  placeholder?: string;
  label: string;
  max?: number;
  className?: string;
}) {
  const [tags, set] = useControlled(value, defaultValue, onValueChange);
  const [text, setText] = useState("");
  const list = useFlip<HTMLDivElement>();
  const latest = useRef(tags);
  latest.current = tags;
  const add = (raw: string) => {
    const next = [...tags];
    for (const t of raw
      .split(/[,\n]/)
      .map((s) => s.trim())
      .filter(Boolean))
      if (!next.some((x) => x.toLowerCase() === t.toLowerCase()) && (!max || next.length < max)) next.push(t);
    if (next.length !== tags.length) set(next);
    setText("");
  };
  return (
    <div
      ref={list}
      className={cn(
        "relative flex min-h-9.5 w-full flex-wrap items-center gap-1.5 rounded-md border border-border bg-field p-1.5 transition-[border-color,box-shadow] duration-220 focus-within:border-ring focus-within:shadow-[0_0_0_4px_color-mix(in_srgb,var(--ring)_24%,transparent)]",
        className,
      )}
    >
      {tags.map((t) => (
        <span
          key={t}
          data-flip={t}
          className="inline-flex h-6 items-center gap-1 rounded-sm bg-secondary ps-2 pe-1 text-[13px] text-secondary-foreground"
        >
          {t}
          <button
            type="button"
            aria-label={`Remove ${t}`}
            onClick={(e) => leave(e.currentTarget.parentElement, () => set(latest.current.filter((x) => x !== t)))}
            className="rounded-sm p-0.5 hover:bg-accent"
          >
            <TbX size={12} />
          </button>
        </span>
      ))}
      <input
        aria-label={label}
        value={text}
        placeholder={tags.length ? "" : placeholder}
        disabled={!!max && tags.length >= max}
        onChange={(e) => (e.target.value.includes(",") ? add(e.target.value) : setText(e.target.value))}
        onPaste={(e) => {
          const p = e.clipboardData.getData("text");
          if (/[,\n]/.test(p)) {
            e.preventDefault();
            add(text + p);
          }
        }}
        onKeyDown={(e) => {
          if (e.key === "Enter" && !e.nativeEvent.isComposing) {
            e.preventDefault();
            add(text);
          } else if (e.key === "Backspace" && !text) set(tags.slice(0, -1));
        }}
        onBlur={() => text && add(text)}
        className="h-6 min-w-24 flex-1 bg-transparent px-1.5 text-sm outline-none placeholder:text-muted-foreground"
      />
    </div>
  );
}

"use client";
import { useEffect, useRef, useState } from "react";
import { TbPencil } from "react-icons/tb";
import { cn } from "@/lib/utils";
import { useControlled } from "@/lib/kolam/utils";

/** Text that turns into a field when clicked. Enter or clicking away saves, Escape cancels. */
export function InlineEdit({
  value,
  defaultValue = "",
  onValueChange,
  label,
  placeholder = "Add text",
  allowEmpty,
  className,
}: {
  value?: string;
  defaultValue?: string;
  /** Runs once, when the edit is saved and the text is different. */
  onValueChange?: (text: string) => void;
  /** What the text is, such as "Project name". */
  label: string;
  placeholder?: string;
  /** Without it, clearing the text puts the old one back. */
  allowEmpty?: boolean;
  /** Set the font size and weight here. The field and the text share it. */
  className?: string;
}) {
  const [text, set] = useControlled(value, defaultValue, onValueChange);
  const [draft, setDraft] = useState<string | null>(null);
  const button = useRef<HTMLButtonElement>(null);
  const refocus = useRef(false);
  const editing = draft !== null;
  useEffect(() => {
    if (!editing && refocus.current) button.current?.focus();
    refocus.current = false;
  }, [editing]);
  const finish = (save: boolean, keyboard: boolean) => {
    if (draft === null) return;
    const next = draft.trim();
    refocus.current = keyboard;
    setDraft(null);
    if (save && next !== text && (next || allowEmpty)) set(next);
  };
  const shape = "-mx-2 min-w-0 max-w-[calc(100%+1rem)] rounded-md px-2 py-1";
  if (editing)
    return (
      <span className={cn("inline-grid max-w-full", className)}>
        {/* An invisible copy gives the field the width of its text. */}
        <span aria-hidden className={cn(shape, "invisible col-start-1 row-start-1 overflow-hidden whitespace-pre")}>
          {draft || placeholder}
        </span>
        <input
          autoFocus
          size={1}
          aria-label={label}
          placeholder={placeholder}
          value={draft}
          onFocus={(e) => e.currentTarget.select()}
          onChange={(e) => setDraft(e.target.value)}
          onBlur={() => finish(true, false)}
          onKeyDown={(e) => {
            if (e.nativeEvent.isComposing) return;
            if (e.key === "Enter") {
              e.preventDefault();
              finish(true, true);
            } else if (e.key === "Escape") {
              e.stopPropagation();
              finish(false, true);
            }
          }}
          className={cn(shape, "col-start-1 row-start-1 bg-field shadow-[inset_0_0_0_1.5px_var(--ring)] outline-none")}
        />
      </span>
    );
  return (
    <span className={cn("inline-grid max-w-full", className)}>
      <button
        ref={button}
        type="button"
        aria-label={`Edit ${label}: ${text || "empty"}`}
        onClick={() => setDraft(text)}
        className={cn(
          shape,
          "group/edit relative cursor-text! text-start transition-colors duration-200 hover:bg-field",
          !text && "text-muted-foreground",
        )}
      >
        <span className="block truncate whitespace-pre">{text || placeholder}</span>
        <TbPencil
          aria-hidden
          className="absolute start-full top-1/2 ms-1.5 size-4 -translate-y-1/2 text-muted-foreground opacity-0 transition-opacity group-hover/edit:opacity-100 group-focus-visible/edit:opacity-100"
        />
      </button>
    </span>
  );
}

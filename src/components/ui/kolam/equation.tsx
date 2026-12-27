"use client";
import { useEffect, useId, useRef, useState } from "react";
import { TbPencil } from "react-icons/tb";
import { parseMath, toMathML } from "@/components/ui/kolam/equation-math";
import { fieldClass } from "@/components/ui/kolam/input";
import { cn } from "@/lib/utils";

/** The typeset maths, or what is wrong with the text. */
function read(text: string, lead?: string, validate?: (text: string) => string | undefined) {
  try {
    const html = toMathML(parseMath(text), lead ? parseMath(lead) : undefined);
    return { html, problem: validate?.(text) };
  } catch (error) {
    return { problem: (error as Error).message };
  }
}

/** Plain text such as "5e^(-30u)" shown as typeset maths. Click to edit it, with a preview as you type. */
export function Equation({
  value,
  onValueChange,
  validate,
  lead,
  color,
  label,
  className,
}: {
  /** Write powers with ^, names with a subscript as M_k, and functions with brackets, as sin(2x). */
  value: string;
  /** Makes it editable. Runs once, when an edit without mistakes is saved. */
  onValueChange?: (text: string) => void;
  /** A check of your own. Return a message to refuse the text. */
  validate?: (text: string) => string | undefined;
  /** The name before the equals sign, such as "y". */
  lead?: string;
  /** Adds a dot in this color, to match a line on a plot. */
  color?: string;
  /** What the equation is, such as "Melody". */
  label: string;
  /** Set the font size here. */
  className?: string;
}) {
  const [draft, setDraft] = useState<string | null>(null);
  const [refused, setRefused] = useState(false);
  const button = useRef<HTMLButtonElement>(null);
  const refocus = useRef(false);
  const note = useId();
  const editing = draft !== null;
  useEffect(() => {
    if (!editing && refocus.current) button.current?.focus();
    refocus.current = false;
  }, [editing]);

  const shown = read(value, lead);
  const typed = editing ? read(draft, lead, validate) : null;
  const finish = (save: boolean, keyboard: boolean) => {
    if (draft === null) return;
    // A mistake keeps the field open, so nothing typed is lost.
    if (save && typed?.problem) return setRefused(true);
    refocus.current = keyboard;
    setDraft(null);
    if (save && draft.trim() !== value) onValueChange?.(draft.trim());
  };

  const dot = color && <span aria-hidden className="size-2.5 shrink-0 rounded-full" style={{ background: color }} />;
  const maths = shown.html ? (
    <span className="block" dangerouslySetInnerHTML={{ __html: shown.html }} />
  ) : (
    <code className="font-mono text-[0.8em] text-destructive">{value}</code>
  );

  if (editing && typed)
    return (
      <div className={cn("flex w-full items-start gap-3 text-lg", className)}>
        {dot && <span className="flex h-9 items-center">{dot}</span>}
        <div className="min-w-0 flex-1">
          <input
            autoFocus
            aria-label={label}
            aria-invalid={refused && !!typed.problem}
            aria-describedby={note}
            autoCapitalize="off"
            autoComplete="off"
            autoCorrect="off"
            spellCheck={false}
            value={draft}
            onChange={(e) => {
              setDraft(e.target.value);
              setRefused(false);
            }}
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
            className={cn(fieldClass, "h-9 px-3 font-mono text-[13px]")}
          />
          <div id={note} aria-live="polite" className="[scrollbar-width:none] mt-1.5 flex min-h-10 items-center overflow-x-auto overflow-y-hidden px-3">
            {typed.problem ? (
              <p className={cn("text-[13px]", refused ? "text-destructive" : "text-muted-foreground")}>{typed.problem}</p>
            ) : (
              <span dangerouslySetInnerHTML={{ __html: typed.html! }} />
            )}
          </div>
        </div>
      </div>
    );

  return (
    <div className={cn("flex max-w-full items-center gap-3 text-lg", className)}>
      {dot}
      {onValueChange ? (
        <button
          ref={button}
          type="button"
          aria-label={`Edit ${label}: ${lead ? `${lead} = ` : ""}${value}`}
          onClick={() => {
            setDraft(value);
            setRefused(false);
          }}
          className="group/equation -mx-2 flex min-w-0 cursor-text! items-center gap-2 rounded-md px-2 py-1.5 text-start transition-colors duration-200 hover:bg-field"
        >
          <span className="[scrollbar-width:none] min-w-0 overflow-x-auto overflow-y-hidden">{maths}</span>
          <TbPencil
            aria-hidden
            className="size-4 shrink-0 text-muted-foreground opacity-0 transition-opacity group-hover/equation:opacity-100 group-focus-visible/equation:opacity-100"
          />
        </button>
      ) : (
        <div role="group" aria-label={label} className="[scrollbar-width:none] min-w-0 overflow-x-auto overflow-y-hidden py-1.5">
          {maths}
        </div>
      )}
    </div>
  );
}

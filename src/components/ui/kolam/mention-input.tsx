"use client";
import { type ReactNode, useId, useRef, useState } from "react";
import { FloatingPortal } from "@floating-ui/react";
import { Textarea } from "@/components/ui/kolam/textarea";
import { popupClass, PopupTree, usePopup, usePopupMotion } from "@/lib/kolam/floating";
import { Glide } from "@/lib/kolam/motion";
import { cn } from "@/lib/utils";
import { useControlled, useOptionNav } from "@/lib/kolam/utils";

export type MentionItem = { value: string; label: string; hint?: string; icon?: ReactNode };
type MentionProps = {
  /** Choices for each trigger character, such as { "@": people, "/": commands }. */
  triggers: Record<string, MentionItem[]>;
  value?: string;
  defaultValue?: string;
  onValueChange?: (text: string) => void;
  /** Runs when someone picks from the list. */
  onPick?: (trigger: string, item: MentionItem) => void;
  label?: string;
  placeholder?: string;
  className?: string;
};

/** A text box that suggests people, commands or anything else after a character such as @ or /. */
export function MentionInput(props: MentionProps) {
  return (
    <PopupTree>
      <MentionInner {...props} />
    </PopupTree>
  );
}
function MentionInner({
  triggers,
  value,
  defaultValue = "",
  onValueChange,
  onPick,
  label = "Message",
  placeholder,
  className,
}: MentionProps) {
  const id = useId();
  const [text, set] = useControlled(value, defaultValue, onValueChange);
  const field = useRef<HTMLTextAreaElement>(null);
  const [query, setQuery] = useState<{ trigger: string; word: string; from: number } | null>(null);
  const matches = query
    ? triggers[query.trigger].filter((m) => `${m.label} ${m.value}`.toLowerCase().includes(query.word)).slice(0, 8)
    : [];
  const open = matches.length > 0;

  /** The unfinished mention just before the cursor, if there is one. */
  const look = () => {
    const el = field.current!;
    const before = el.value.slice(0, el.selectionStart);
    const word = before.split(/\s/).at(-1)!;
    const next =
      el.selectionStart === el.selectionEnd && word && Object.hasOwn(triggers, word[0])
        ? { trigger: word[0], word: word.slice(1).toLowerCase(), from: before.length - word.length }
        : null;
    if (next?.word !== query?.word || next?.trigger !== query?.trigger) nav.setActive(0);
    setQuery(next);
  };
  const pick = (i: number) => {
    if (!query) return;
    const el = field.current!,
      item = matches[i],
      added = `${query.trigger}${item.value} `;
    const at = query.from + added.length;
    set(text.slice(0, query.from) + added + text.slice(el.selectionStart).replace(/^ /, ""));
    setQuery(null);
    onPick?.(query.trigger, item);
    requestAnimationFrame(() => {
      el.focus();
      el.setSelectionRange(at, at);
    });
  };
  const nav = useOptionNav(matches.length, pick);
  const { refs, floatingStyles, context } = usePopup({ open, onOpenChange: (v) => !v && setQuery(null) });
  const { isMounted, panel } = usePopupMotion(context);
  return (
    <div ref={refs.setReference} className={cn("w-full", className)}>
      <Textarea
        ref={field}
        role="combobox"
        aria-label={label}
        aria-expanded={open}
        aria-autocomplete="list"
        aria-controls={open ? id : undefined}
        aria-activedescendant={open ? `${id}-${nav.active}` : undefined}
        placeholder={placeholder}
        value={text}
        onChange={(e) => {
          set(e.target.value);
          look();
        }}
        onSelect={look}
        onBlur={() => setQuery(null)}
        onKeyDown={(e) => {
          if (!open) return;
          if (e.key === "Escape") {
            e.stopPropagation();
            setQuery(null);
          } else if (e.key === "Tab" && !e.shiftKey) {
            e.preventDefault();
            pick(nav.active);
          } else nav.onKeyDown(e);
        }}
      />
      {isMounted && open && (
        <FloatingPortal>
          <div ref={refs.setFloating} style={floatingStyles} className="z-50">
            <div
              {...panel}
              id={id}
              role="listbox"
              aria-label="Suggestions"
              className={cn(popupClass, "relative isolate max-h-(--popup-max-h) w-64 overflow-y-auto p-1.5 text-sm")}
            >
              <Glide to="[data-active]" className="rounded-sm bg-accent" />
              {matches.map((m, i) => (
                <div
                  key={m.value}
                  id={`${id}-${i}`}
                  role="option"
                  aria-selected={i === nav.active}
                  data-active={i === nav.active || undefined}
                  // Keeps the cursor in the text box.
                  onPointerDown={(e) => e.preventDefault()}
                  onPointerMove={() => nav.setActive(i)}
                  onClick={() => pick(i)}
                  className="flex min-h-9 cursor-pointer items-center gap-2.5 rounded-sm px-2.5"
                >
                  {m.icon}
                  <span className="flex-1 truncate">{m.label}</span>
                  {m.hint && <span className="text-xs text-muted-foreground">{m.hint}</span>}
                </div>
              ))}
            </div>
          </div>
        </FloatingPortal>
      )}
    </div>
  );
}

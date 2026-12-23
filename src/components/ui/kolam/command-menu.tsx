"use client";
import { cloneElement, Fragment, type ReactElement, type ReactNode, useEffect, useId, useMemo, useState } from "react";
import { TbSearch } from "react-icons/tb";
import { Modal } from "@/components/ui/kolam/dialog";
import { Kbd } from "@/components/ui/kolam/kbd";
import { Glide } from "@/lib/kolam/motion";
import { cn } from "@/lib/utils";
import { useControlled, useOptionNav } from "@/lib/kolam/utils";

export type Command = {
  id: string;
  label: string;
  group?: string;
  icon?: ReactNode;
  shortcut?: string[];
  keywords?: string;
  onRun: () => void;
};
/** Letters may be skipped, so "opset" finds "Open settings". Higher score is a better match. */
export function fuzzyScore(query: string, text: string) {
  const q = query.toLowerCase().replace(/\s+/g, ""),
    t = text.toLowerCase();
  if (!q) return 1;
  const whole = t.indexOf(query.toLowerCase().trim());
  if (whole >= 0) return 1000 - whole;
  let score = 0,
    last = -1;
  for (const ch of q) {
    const i = t.indexOf(ch, last + 1);
    if (i < 0) return 0;
    score += i === last + 1 ? 6 : /\W/.test(t[i - 1] ?? " ") ? 5 : 1;
    last = i;
  }
  return score;
}
export function CommandMenu({
  commands,
  open,
  onOpenChange,
  hotkey = "k",
  placeholder = "Search commands",
  trigger,
}: {
  commands: Command[];
  open?: boolean;
  onOpenChange?: (v: boolean) => void;
  hotkey?: string | null;
  placeholder?: string;
  trigger?: ReactElement<{ onClick?: () => void }>;
}) {
  const [isOpen, set] = useControlled(open, false, onOpenChange);
  const [query, setQuery] = useState("");
  const id = useId();
  const found = useMemo(() => {
    const scored = commands
      .map((c) => {
        // A match in the name beats the same kind of match in the keywords.
        const name = fuzzyScore(query, c.label);
        return { c, s: name ? name + 500 : fuzzyScore(query, `${c.label} ${c.keywords ?? ""}`) };
      })
      .filter((x) => x.s > 0);
    if (query) scored.sort((a, b) => b.s - a.s);
    const groups = [...new Set(scored.map((x) => x.c.group ?? ""))];
    return groups.flatMap((g) => scored.filter((x) => (x.c.group ?? "") === g).map((x) => x.c));
  }, [commands, query]);
  const change = (v: boolean) => {
    setQuery("");
    nav.setActive(0);
    set(v);
  };
  const run = (i: number) => {
    const c = found[i];
    if (c) {
      change(false);
      window.dispatchEvent(new CustomEvent("interface-sound", { detail: "command" }));
      c.onRun();
    }
  };
  const nav = useOptionNav(found.length, run);
  useEffect(() => {
    if (!hotkey) return;
    const key = (e: globalThis.KeyboardEvent) => {
      if (e.key.toLowerCase() === hotkey && (e.metaKey || e.ctrlKey)) {
        e.preventDefault();
        change(!isOpen);
      }
    };
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  });
  useEffect(() => {
    document.getElementById(`${id}-${nav.active}`)?.scrollIntoView({ block: "nearest" });
  }, [nav.active, id]);
  return (
    <>
      {trigger && cloneElement(trigger, { onClick: () => change(true) })}
      <Modal open={isOpen} onOpenChange={change} label="Command menu" className="mt-[12vh] mb-auto max-w-lg">
        <div className="flex items-center gap-2.5 border-b border-border px-4 text-muted-foreground">
          <TbSearch aria-hidden />
          <input
            autoFocus
            role="combobox"
            aria-expanded
            aria-controls={id}
            aria-activedescendant={found.length ? `${id}-${nav.active}` : undefined}
            aria-label={placeholder}
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              nav.setActive(0);
            }}
            onKeyDown={nav.onKeyDown}
            placeholder={placeholder}
            className="h-12 flex-1 bg-transparent text-foreground outline-none placeholder:text-muted-foreground"
          />
        </div>
        <div id={id} role="listbox" aria-label="Commands" className="relative isolate max-h-80 overflow-y-auto p-1.5">
          <Glide to='[aria-selected="true"]' className="rounded-md bg-accent" />
          {found.map((c, i) => (
            <Fragment key={c.id}>
              {c.group && c.group !== found[i - 1]?.group && (
                <div role="presentation" className="px-2.5 pt-2 pb-1 text-xs font-medium text-muted-foreground">
                  {c.group}
                </div>
              )}
              <div
                id={`${id}-${i}`}
                role="option"
                aria-selected={i === nav.active}
                onPointerMove={() => nav.setActive(i)}
                onClick={() => run(i)}
                className={cn(
                  "flex h-10 cursor-pointer items-center gap-3 rounded-md px-2.5 text-sm",
                  i === nav.active && "[&>span:first-child]:scale-115 [&>span:first-child]:text-foreground",
                )}
              >
                <span className="text-muted-foreground transition-[scale,color] duration-200 ease-spring">
                  {c.icon}
                </span>
                <span className="flex-1">{c.label}</span>
                {c.shortcut && <Kbd keys={c.shortcut} />}
              </div>
            </Fragment>
          ))}
          {!found.length && (
            <p className="animate-rise py-8 text-center text-sm text-muted-foreground">
              Nothing matches "{query}". Try a shorter word.
            </p>
          )}
        </div>
      </Modal>
    </>
  );
}

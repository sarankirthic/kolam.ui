"use client";
import { type KeyboardEvent, useRef, useState } from "react";
import { TbCheck, TbChevronDown, TbChevronRight } from "react-icons/tb";
import { fieldClass } from "@/components/ui/kolam/input";
import { Popover } from "@/components/ui/kolam/popover";
import { cn } from "@/lib/utils";
import { useControlled } from "@/lib/kolam/utils";

export type CascadeOption = { value: string; label: string; children?: CascadeOption[] };

/** Choose by narrowing down, one column at a time: country, then state, then city. */
export function Cascader({
  options,
  value,
  defaultValue = [],
  onValueChange,
  label,
  placeholder = "Choose",
  className,
}: {
  options: CascadeOption[];
  /** The whole trail, such as ["south", "tn", "chennai"]. */
  value?: string[];
  defaultValue?: string[];
  onValueChange?: (trail: string[]) => void;
  label: string;
  placeholder?: string;
  className?: string;
}) {
  const [chosen, set] = useControlled(value, defaultValue, onValueChange);
  const [open, setOpen] = useState(false);
  const [trail, setTrail] = useState<string[]>([]);
  const box = useRef<HTMLDivElement>(null);
  const follow = (path: string[]) => {
    const found: CascadeOption[] = [];
    let list: CascadeOption[] | undefined = options;
    for (const v of path) {
      const next: CascadeOption | undefined = list?.find((o) => o.value === v);
      if (!next) break;
      found.push(next);
      list = next.children;
    }
    return found;
  };
  const columns = [options, ...follow(trail).flatMap((o) => (o.children ? [o.children] : []))];
  const focus = (col: number, row: number) =>
    requestAnimationFrame(() => box.current?.querySelector<HTMLElement>(`[data-at="${col}-${row}"]`)?.focus());
  const pick = (o: CascadeOption, col: number) => {
    const next = [...trail.slice(0, col), o.value];
    setTrail(next);
    if (o.children) return;
    set(next);
    setOpen(false);
  };
  const keys = (e: KeyboardEvent, o: CascadeOption, col: number, row: number) => {
    const list = columns[col];
    const run = {
      ArrowDown: () => focus(col, (row + 1) % list.length),
      ArrowUp: () => focus(col, (row - 1 + list.length) % list.length),
      ArrowRight: () => {
        if (!o.children) return;
        pick(o, col);
        focus(col + 1, 0);
      },
      ArrowLeft: () => {
        if (col) focus(col - 1, Math.max(0, columns[col - 1].findIndex((p) => p.value === trail[col - 1])));
      },
      Home: () => focus(col, 0),
      End: () => focus(col, list.length - 1),
    }[e.key];
    if (!run) return;
    e.preventDefault();
    run();
  };
  const text = follow(chosen).map((o) => o.label).join(" / ");
  return (
    <Popover
      open={open}
      onOpenChange={(v) => {
        setOpen(v);
        if (v) setTrail(chosen);
      }}
      placement="bottom-start"
      label={label}
      className="p-0"
      trigger={
        <button
          type="button"
          aria-label={`${label}: ${text || placeholder}`}
          className={cn(fieldClass, "flex h-9.5 items-center justify-between gap-2 px-3 text-start", className)}
        >
          <span className={cn("truncate", !text && "text-muted-foreground")}>{text || placeholder}</span>
          <TbChevronDown aria-hidden className={cn("shrink-0 text-muted-foreground transition-[rotate] duration-220 ease-spring", open && "rotate-180")} />
        </button>
      }
    >
      <div ref={box} className="flex max-w-[calc(100vw-16px)] overflow-x-auto">
        {columns.map((list, col) => (
          <ul key={trail.slice(0, col).join("/")} className={cn("max-h-72 w-44 shrink-0 overflow-y-auto p-1.5", col > 0 && "animate-next border-s border-border")}>
            {list.map((o, row) => {
              const on = trail[col] === o.value;
              return (
                <li key={o.value}>
                  <button
                    type="button"
                    data-at={`${col}-${row}`}
                    aria-expanded={o.children ? on : undefined}
                    aria-pressed={o.children ? undefined : chosen.join("/") === [...trail.slice(0, col), o.value].join("/")}
                    onClick={() => pick(o, col)}
                    onKeyDown={(e) => keys(e, o, col, row)}
                    className={cn("flex h-8.5 w-full items-center gap-2 rounded-sm px-2.5 text-start -outline-offset-2! transition-colors duration-150 hover:bg-muted", on && "bg-accent font-medium hover:bg-accent")}
                  >
                    <span className="flex-1 truncate">{o.label}</span>
                    {o.children ? <TbChevronRight aria-hidden className="text-muted-foreground rtl:rotate-180" /> : on && <TbCheck aria-hidden />}
                  </button>
                </li>
              );
            })}
          </ul>
        ))}
      </div>
    </Popover>
  );
}

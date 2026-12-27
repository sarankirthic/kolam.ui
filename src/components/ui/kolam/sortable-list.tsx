"use client";
import { type ReactNode, useRef, useState } from "react";
import { TbGripVertical } from "react-icons/tb";
import { useFlip } from "@/lib/kolam/motion";
import { cn } from "@/lib/utils";
import { useControlled } from "@/lib/kolam/utils";

export type SortableItem = { id: string; label: string; content?: ReactNode };

/** A list to put in order. Drag by the handle, or focus it and use the up and down arrows. */
export function SortableList({
  items,
  defaultItems = [],
  onItemsChange,
  label,
  className,
}: {
  items?: SortableItem[];
  defaultItems?: SortableItem[];
  onItemsChange?: (items: SortableItem[]) => void;
  label: string;
  className?: string;
}) {
  const [list, set] = useControlled(items, defaultItems, onItemsChange);
  const [held, setHeld] = useState<string | null>(null);
  const [heard, setHeard] = useState("");
  const box = useFlip<HTMLOListElement>();
  const latest = useRef(list);
  latest.current = list;
  const move = (id: string, to: number) => {
    const from = latest.current.findIndex((i) => i.id === id);
    if (to < 0 || to >= latest.current.length || to === from) return;
    const next = [...latest.current];
    next.splice(to, 0, ...next.splice(from, 1));
    latest.current = next;
    set(next);
    setHeard(`${next[to].label}, now ${to + 1} of ${next.length}`);
  };
  return (
    <>
      <ol ref={box} aria-label={label} className={cn("relative grid w-full gap-2 text-sm", className)}>
        {list.map((item, i) => (
          <li
            key={item.id}
            data-flip={item.id}
            className={cn("relative flex min-h-12 items-center gap-1 rounded-lg bg-card pe-4 shadow-raised transition-[box-shadow,scale] duration-200 ease-spring", held === item.id && "z-1 scale-[1.015] shadow-popup")}
          >
            <button
              type="button"
              aria-label={`Move ${item.label}, ${i + 1} of ${list.length}. Use the up and down arrows.`}
              onKeyDown={(e) => {
                const by = { ArrowUp: -1, ArrowDown: 1 }[e.key];
                if (!by) return;
                e.preventDefault();
                move(item.id, i + by);
              }}
              onPointerDown={(e) => {
                if (e.button) return;
                e.currentTarget.setPointerCapture(e.pointerId);
                setHeld(item.id);
              }}
              onPointerMove={(e) => {
                if (!e.currentTarget.hasPointerCapture(e.pointerId)) return;
                // Layout positions, because getBoundingClientRect would include rows that are still sliding.
                const y = e.clientY - box.current!.getBoundingClientRect().top;
                const rows = [...box.current!.children] as HTMLElement[];
                const at = rows.findIndex((r) => y < r.offsetTop + r.offsetHeight);
                const here = latest.current.findIndex((x) => x.id === item.id);
                const to = at < 0 ? rows.length - 1 : at;
                // Waits for the middle of the next row, so rows of different heights do not flicker.
                const middle = rows[to].offsetTop + rows[to].offsetHeight / 2;
                if ((to > here && y > middle) || (to < here && y < middle)) move(item.id, to);
              }}
              onPointerUp={() => setHeld(null)}
              onPointerCancel={() => setHeld(null)}
              className="grid h-12 w-10 shrink-0 cursor-grab touch-none place-items-center rounded-lg text-muted-foreground transition-colors hover:text-foreground active:cursor-grabbing"
            >
              <TbGripVertical />
            </button>
            <div className="min-w-0 flex-1">{item.content ?? item.label}</div>
          </li>
        ))}
      </ol>
      <span role="status" className="sr-only">
        {heard}
      </span>
    </>
  );
}

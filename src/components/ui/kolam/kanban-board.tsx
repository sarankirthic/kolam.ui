"use client";
import { Fragment, type KeyboardEvent, type ReactNode, useState } from "react";
import { Roll, useFlip } from "@/lib/kolam/motion";
import { cn } from "@/lib/utils";

export type KanbanCard = { id: string; title: string; meta?: ReactNode; column: string };
/** Drag cards, or focus one and hold Alt with the arrow keys. */
export function KanbanBoard({
  columns,
  cards,
  onChange,
  className,
}: {
  columns: { id: string; title: string; limit?: number }[];
  cards: KanbanCard[];
  onChange?: (c: KanbanCard[]) => void;
  className?: string;
}) {
  const [items, setItems] = useState(cards);
  const [dragging, setDragging] = useState<string | null>(null);
  const [target, setTarget] = useState<{ column: string; before: string | null } | null>(null);
  const board = useFlip<HTMLDivElement>();
  const [said, setSaid] = useState("");
  const move = (id: string, column: string, before: string | null) => {
    const card = items.find((c) => c.id === id);
    if (!card || before === id) return;
    const rest = items.filter((c) => c.id !== id);
    const at = before ? rest.findIndex((c) => c.id === before) : rest.length;
    const next = [...rest.slice(0, at), { ...card, column }, ...rest.slice(at)];
    setItems(next);
    onChange?.(next);
    setSaid(`${card.title} moved to ${columns.find((c) => c.id === column)?.title}`);
  };
  const keys = (e: KeyboardEvent, card: KanbanCard) => {
    if (!e.altKey || !e.key.startsWith("Arrow")) return;
    e.preventDefault();
    const mine = items.filter((c) => c.column === card.column),
      i = mine.indexOf(card),
      col = columns.findIndex((c) => c.id === card.column);
    if (e.key === "ArrowUp" && i > 0) move(card.id, card.column, mine[i - 1].id);
    if (e.key === "ArrowDown" && i < mine.length - 1) move(card.id, card.column, mine[i + 2]?.id ?? null);
    const next = columns[col + (e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 99)];
    if (next) move(card.id, next.id, null);
    const el = e.currentTarget as HTMLElement;
    requestAnimationFrame(() => (document.getElementById(el.id) ?? el).focus());
  };
  const line = <li aria-hidden className="h-0.5 animate-[grow-x_.16s_var(--ease-spring)] rounded bg-primary" />;
  return (
    <div ref={board} className={cn("relative flex w-full gap-3 overflow-x-auto p-1 pb-3", className)}>
      {columns.map((col) => {
        const mine = items.filter((c) => c.column === col.id),
          over = !!col.limit && mine.length > col.limit;
        return (
          <section
            key={col.id}
            aria-label={col.title}
            className="flex min-w-52 flex-1 flex-col rounded-lg bg-field p-2 shadow-[inset_0_1px_3px_rgb(0_0_0/.08)]"
            onDragOver={(e) => {
              e.preventDefault();
              if (e.target === e.currentTarget || !(e.target as HTMLElement).closest("[data-card]"))
                setTarget({ column: col.id, before: null });
            }}
            onDrop={(e) => {
              e.preventDefault();
              if (dragging && target) move(dragging, target.column, target.before);
              setDragging(null);
              setTarget(null);
            }}
          >
            <h4 className="flex justify-between px-1.5 pt-0.5 pb-2 text-sm font-medium">
              {col.title}
              <span
                className={cn(
                  "font-normal text-muted-foreground transition-colors",
                  over && "font-medium text-destructive",
                )}
              >
                <Roll>{mine.length}</Roll>
                {col.limit ? ` of ${col.limit}` : ""}
              </span>
            </h4>
            <ul className="grid min-h-16 content-start gap-2">
              {mine.map((c) => (
                <Fragment key={c.id}>
                  {dragging && target?.column === col.id && target.before === c.id && line}
                  <li
                    id={`card-${c.id}`}
                    data-card
                    data-flip={c.id}
                    draggable
                    tabIndex={0}
                    aria-roledescription="Movable card"
                    onKeyDown={(e) => keys(e, c)}
                    onDragStart={(e) => {
                      e.dataTransfer.effectAllowed = "move";
                      e.dataTransfer.setData("text/plain", c.id);
                      setDragging(c.id);
                    }}
                    onDragEnd={() => {
                      setDragging(null);
                      setTarget(null);
                    }}
                    onDragOver={(e) => {
                      const r = e.currentTarget.getBoundingClientRect();
                      setTarget({
                        column: col.id,
                        before: e.clientY < r.top + r.height / 2 ? c.id : (mine[mine.indexOf(c) + 1]?.id ?? null),
                      });
                    }}
                    className={cn(
                      "cursor-grab rounded-md bg-card p-3 text-sm shadow-raised transition-[opacity,rotate,scale] duration-200 ease-spring",
                      dragging === c.id && "opacity-40",
                    )}
                  >
                    <p className="font-medium">{c.title}</p>
                    {c.meta && (
                      <div className="mt-2 flex items-center gap-2 text-[13px] text-muted-foreground">{c.meta}</div>
                    )}
                  </li>
                </Fragment>
              ))}
              {dragging && target?.column === col.id && target.before === null && line}
            </ul>
          </section>
        );
      })}
      <span className="sr-only" aria-live="polite">
        {said}
      </span>
    </div>
  );
}

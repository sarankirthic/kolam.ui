"use client";
import { type KeyboardEvent, type ReactNode, useRef, useState } from "react";
import { TbChevronRight, TbFile, TbFolder, TbFolderOpen } from "react-icons/tb";
import { cn } from "@/lib/utils";
import { useControlled } from "@/lib/kolam/utils";

export type TreeNode = {
  id: string;
  label: string;
  icon?: ReactNode;
  /** Shown at the end of the row. */
  end?: ReactNode;
  /** An empty list makes an empty folder. */
  children?: TreeNode[];
};
type Row = { node: TreeNode; level: number; at: number; of: number; parent?: string };

/** Files, or anything else that nests. Arrow keys move, open and close. Typing a name jumps to it. */
export function TreeView({
  nodes,
  label,
  selected,
  defaultSelected = "",
  onSelect,
  defaultOpen = [],
  className,
}: {
  nodes: TreeNode[];
  label: string;
  selected?: string;
  defaultSelected?: string;
  onSelect?: (id: string) => void;
  /** Ids of the folders that start open. */
  defaultOpen?: string[];
  className?: string;
}) {
  const [picked, pick] = useControlled(selected, defaultSelected, onSelect);
  const [open, setOpen] = useState(() => new Set(defaultOpen));
  const [active, setActive] = useState("");
  const box = useRef<HTMLDivElement>(null);
  const typed = useRef({ text: "", time: 0 });

  const rows: Row[] = [];
  const walk = (list: TreeNode[], level: number, parent?: string) =>
    list.forEach((node, i) => {
      rows.push({ node, level, at: i + 1, of: list.length, parent });
      if (node.children && open.has(node.id)) walk(node.children, level + 1, node.id);
    });
  walk(nodes, 1);
  // Exactly one row can be reached with Tab, even after its folder closes.
  const has = (id: string) => rows.some((r) => r.node.id === id);
  const stop = has(active) ? active : has(picked) ? picked : rows[0]?.node.id;

  const toggle = (id: string, to = !open.has(id)) => {
    const next = new Set(open);
    if (to) next.add(id);
    else next.delete(id);
    setOpen(next);
  };
  const focus = (id?: string) => {
    if (id === undefined) return;
    setActive(id);
    [...box.current!.querySelectorAll<HTMLElement>("[data-id]")].find((el) => el.dataset.id === id)?.focus();
  };
  const press = (row: Row) => {
    setActive(row.node.id);
    if (row.node.children) toggle(row.node.id);
    pick(row.node.id);
  };
  const keys = (e: KeyboardEvent, row: Row) => {
    const { node } = row,
      i = rows.indexOf(row),
      isOpen = open.has(node.id);
    const run: Record<string, () => void> = {
      ArrowDown: () => focus(rows[i + 1]?.node.id),
      ArrowUp: () => focus(rows[i - 1]?.node.id),
      Home: () => focus(rows[0].node.id),
      End: () => focus(rows.at(-1)!.node.id),
      ArrowRight: () => {
        if (!node.children) return;
        if (!isOpen) toggle(node.id, true);
        else if (node.children.length) focus(rows[i + 1].node.id);
      },
      ArrowLeft: () => (node.children && isOpen ? toggle(node.id, false) : focus(row.parent)),
      Enter: () => press(row),
      " ": () => press(row),
    };
    if (run[e.key]) {
      e.preventDefault();
      run[e.key]();
    } else if (e.key.length === 1 && !e.metaKey && !e.ctrlKey && !e.altKey) {
      const now = Date.now();
      typed.current = { text: (now - typed.current.time < 600 ? typed.current.text : "") + e.key.toLowerCase(), time: now };
      const { text } = typed.current;
      // A single letter moves on to the next match. More letters narrow the current one.
      const from = text.length > 1 ? i : i + 1;
      focus([...rows.slice(from), ...rows.slice(0, from)].find((r) => r.node.label.toLowerCase().startsWith(text))?.node.id);
    }
  };
  return (
    <div ref={box} role="tree" aria-label={label} className={cn("w-full text-sm", className)}>
      {rows.map((row) => {
        const { node, level } = row,
          isOpen = open.has(node.id);
        return (
          <div
            key={node.id}
            role="treeitem"
            data-id={node.id}
            aria-level={level}
            aria-setsize={row.of}
            aria-posinset={row.at}
            aria-expanded={node.children ? isOpen : undefined}
            aria-selected={picked === node.id}
            tabIndex={node.id === stop ? 0 : -1}
            onClick={() => press(row)}
            onFocus={() => setActive(node.id)}
            onKeyDown={(e) => keys(e, row)}
            style={{ paddingInlineStart: `${(level - 1) * 1.125 + 0.5}rem` }}
            className={cn(
              "relative flex h-8 animate-fade cursor-pointer items-center gap-1.5 rounded-sm pe-2.5 -outline-offset-2! transition-colors duration-150 select-none hover:bg-muted",
              picked === node.id && "bg-secondary font-medium hover:bg-secondary",
            )}
          >
            {/* Guide lines, one for each folder this row is inside. */}
            {Array.from({ length: level - 1 }, (_, i) => (
              <span key={i} aria-hidden className="absolute inset-y-0 w-px bg-border" style={{ insetInlineStart: `${i * 1.125 + 1}rem` }} />
            ))}
            <TbChevronRight
              aria-hidden
              className={cn(
                "size-4 shrink-0 text-muted-foreground transition-[rotate] duration-200 ease-spring",
                !node.children && "invisible",
                isOpen ? "rotate-90" : "rtl:rotate-180",
              )}
            />
            <span aria-hidden className="shrink-0 text-base text-muted-foreground">
              {node.icon ?? (node.children ? isOpen ? <TbFolderOpen /> : <TbFolder /> : <TbFile />)}
            </span>
            <span className="min-w-0 flex-1 truncate">{node.label}</span>
            {node.end && <span className="text-xs text-muted-foreground">{node.end}</span>}
          </div>
        );
      })}
    </div>
  );
}

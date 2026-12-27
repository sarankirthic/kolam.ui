"use client";
import { type KeyboardEvent, useMemo, useRef, useState } from "react";
import { cn } from "@/lib/utils";
import { clamp, useControlled } from "@/lib/kolam/utils";

/** What was typed in each cell, by its name: { A1: "12", B1: "=A1*2" }. */
export type SheetCells = Record<string, string>;
const nameOf = (col: number, row: number) => `${String.fromCharCode(65 + col)}${row + 1}`;

/** Works out one cell. Understands + - * / ( ), cell names, and SUM, AVERAGE, MIN, MAX and COUNT over ranges. */
export function sheetValue(cells: SheetCells, name: string, seen: string[] = []): string | number {
  const text = (cells[name] ?? "").trim();
  if (!text.startsWith("=")) return text !== "" && Number.isFinite(Number(text)) ? Number(text) : text;
  if (seen.includes(name)) throw new Error("Refers to itself");
  const path = [...seen, name];
  const parts = text.slice(1).toUpperCase().match(/[A-Z]\d+|[A-Z]+|\d+\.?\d*|\.\d+|[^\s]/g) ?? [];
  let i = 0;
  const take = (what: string) => {
    if (parts[i] !== what) throw new Error("Check the formula");
    i++;
  };
  const number = (cell: string) => {
    const v = sheetValue(cells, cell, path);
    if (v === "") return 0;
    if (typeof v !== "number") throw new Error(`${cell} is not a number`);
    return v;
  };
  const range = (): number[] => {
    const from = parts[i++] ?? "";
    if (parts[i] !== ":") {
      i--;
      return [sum()];
    }
    i++;
    const to = parts[i++] ?? "";
    if (![from, to].every((c) => /^[A-Z]\d+$/.test(c))) throw new Error("Check the range");
    const cols = [from, to].map((c) => c.charCodeAt(0) - 65).sort((a, b) => a - b),
      rows = [from, to].map((c) => +c.slice(1) - 1).sort((a, b) => a - b);
    // A typo such as A1:A99999999 must not freeze the page.
    if (rows[1] - rows[0] > 999) throw new Error("That range is too long");
    const out: number[] = [];
    for (let r = rows[0]; r <= rows[1]; r++)
      for (let c = cols[0]; c <= cols[1]; c++) {
        // Words and empty cells inside a range are skipped.
        const v = sheetValue(cells, nameOf(c, r), path);
        if (typeof v === "number") out.push(v);
      }
    return out;
  };
  const atom = (): number => {
    const p = parts[i++];
    if (p === "-") return -atom();
    if (p === "(") {
      const v = sum();
      take(")");
      return v;
    }
    if (p !== undefined && /^[\d.]/.test(p)) return Number(p);
    if (p !== undefined && /^[A-Z]\d+$/.test(p)) return number(p);
    const add = (l: number[]) => l.reduce((a, b) => a + b, 0);
    const run: Record<string, (l: number[]) => number> = {
      SUM: add,
      AVERAGE: (l) => add(l) / l.length,
      MIN: (l) => Math.min(...l),
      MAX: (l) => Math.max(...l),
      COUNT: (l) => l.length,
    };
    if (p === undefined || !Object.hasOwn(run, p)) throw new Error("Check the formula");
    take("(");
    const list = range();
    while (parts[i] === ",") {
      i++;
      list.push(...range());
    }
    take(")");
    return run[p](list);
  };
  const product = (): number => {
    let v = atom();
    while (parts[i] === "*" || parts[i] === "/") v = parts[i++] === "*" ? v * atom() : v / atom();
    return v;
  };
  function sum(): number {
    let v = product();
    while (parts[i] === "+" || parts[i] === "-") v = parts[i++] === "+" ? v + product() : v - product();
    return v;
  }
  const out = sum();
  if (i < parts.length) throw new Error("Check the formula");
  if (!Number.isFinite(out)) throw new Error("Cannot divide by zero");
  // Hides sums such as 0.1 + 0.2 = 0.30000000000000004.
  return Number(out.toFixed(10));
}

/** A small sheet with formulas. Arrow keys move, typing replaces, Enter edits and Delete clears. */
export function Spreadsheet({
  cells,
  defaultCells = {},
  onCellsChange,
  cols = 5,
  rows = 8,
  label,
  className,
}: {
  cells?: SheetCells;
  defaultCells?: SheetCells;
  onCellsChange?: (cells: SheetCells) => void;
  /** Up to 26. */
  cols?: number;
  rows?: number;
  label: string;
  className?: string;
}) {
  const [data, setData] = useControlled(cells, defaultCells, onCellsChange);
  const [at, setAt] = useState({ col: 0, row: 0 });
  const [draft, setDraft] = useState<string | null>(null);
  const grid = useRef<HTMLTableElement>(null);
  const wide = Math.min(26, cols);
  const here = nameOf(at.col, at.row);
  const shown = useMemo(() => {
    const out: Record<string, { value: string | number; error?: string }> = {};
    for (const name of Object.keys(data)) {
      try {
        out[name] = { value: sheetValue(data, name) };
      } catch (e) {
        out[name] = { value: "Error", error: (e as Error).message };
      }
    }
    return out;
  }, [data]);

  const go = (col: number, row: number) => {
    const next = { col: clamp(col, 0, wide - 1), row: clamp(row, 0, rows - 1) };
    setAt(next);
    grid.current?.querySelector<HTMLElement>(`[data-cell="${nameOf(next.col, next.row)}"]`)?.focus();
  };
  const save = (text: string) => {
    const next = { ...data };
    if (text.trim()) next[here] = text;
    else delete next[here];
    setData(next);
  };
  const commit = () => {
    if (draft !== null && draft !== (data[here] ?? "")) save(draft);
    setDraft(null);
  };
  const keys = (e: KeyboardEvent) => {
    if (draft !== null) return;
    const { col, row } = at;
    const move: Record<string, [number, number]> = {
      ArrowLeft: [col - 1, row],
      ArrowRight: [col + 1, row],
      ArrowUp: [col, row - 1],
      ArrowDown: [col, row + 1],
      Home: [0, row],
      End: [wide - 1, row],
    };
    if (move[e.key]) go(...move[e.key]);
    else if (e.key === "Enter" || e.key === "F2") setDraft(data[here] ?? "");
    else if (e.key === "Delete" || e.key === "Backspace") save("");
    else if (e.key.length === 1 && !e.ctrlKey && !e.metaKey && !e.altKey) setDraft(e.key);
    else return;
    e.preventDefault();
  };
  return (
    <div className={cn("w-full overflow-hidden rounded-lg bg-card text-sm shadow-raised", className)}>
      <div className="flex h-10 items-center gap-3 border-b border-border px-3">
        <span className="w-8 font-medium">{here}</span>
        <span className="min-w-0 flex-1 truncate font-mono text-[13px] text-muted-foreground">{draft ?? data[here] ?? ""}</span>
        {shown[here]?.error && draft === null && <span className="text-[13px] text-destructive">{shown[here].error}</span>}
      </div>
      <div className="overflow-x-auto">
        <table ref={grid} role="grid" aria-label={label} className="w-full border-collapse" onKeyDown={keys}>
          <thead>
            <tr className="bg-muted text-xs text-muted-foreground">
              <td className="w-10" />
              {Array.from({ length: wide }, (_, c) => (
                <th key={c} scope="col" className={cn("h-7 min-w-24 border-s border-border font-medium", c === at.col && "text-foreground")}>
                  {String.fromCharCode(65 + c)}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {Array.from({ length: rows }, (_, r) => (
              <tr key={r} className="border-t border-border">
                <th scope="row" className={cn("bg-muted text-xs font-medium text-muted-foreground", r === at.row && "text-foreground")}>
                  {r + 1}
                </th>
                {Array.from({ length: wide }, (_, c) => {
                  const name = nameOf(c, r),
                    cell = shown[name],
                    active = name === here,
                    editing = active && draft !== null;
                  return (
                    <td
                      key={c}
                      data-cell={name}
                      role="gridcell"
                      tabIndex={active ? 0 : -1}
                      aria-selected={active}
                      aria-invalid={cell?.error ? true : undefined}
                      onFocus={() => {
                        if (!active) setAt({ col: c, row: r });
                      }}
                      onDoubleClick={() => setDraft(data[name] ?? "")}
                      className={cn(
                        "relative h-9 cursor-cell border-s border-border px-2.5 outline-none",
                        typeof cell?.value === "number" && "text-end tabular-nums",
                        cell?.error && "text-destructive",
                        active && "shadow-[inset_0_0_0_2px_var(--ring)]",
                      )}
                    >
                      {editing ? (
                        <input
                          autoFocus
                          aria-label={`Edit ${name}`}
                          value={draft}
                          onChange={(e) => setDraft(e.target.value)}
                          onBlur={commit}
                          onKeyDown={(e) => {
                            if (e.nativeEvent.isComposing || !["Enter", "Tab", "Escape"].includes(e.key)) return;
                            e.preventDefault();
                            e.stopPropagation();
                            if (e.key === "Escape") setDraft(null);
                            else commit();
                            if (e.key === "Enter") go(c, r + 1);
                            else if (e.key === "Tab") go(c + (e.shiftKey ? -1 : 1), r);
                            else go(c, r);
                          }}
                          className="absolute inset-0 w-full bg-card px-2.5 text-start shadow-[inset_0_0_0_2px_var(--ring)] outline-none"
                        />
                      ) : typeof cell?.value === "number" ? (
                        cell.value.toLocaleString("en-IN")
                      ) : (
                        cell?.value
                      )}
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

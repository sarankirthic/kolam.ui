"use client";
import { useMemo, useState } from "react";
import { ToggleGroup } from "@/components/ui/kolam/toggle-group";
import { cn } from "@/lib/utils";

type Line = { kind: "same" | "add" | "remove"; text: string; old?: number; now?: number };

/** Matches lines that both versions share, in order. Everything else was added or removed. */
function compare(before: string, after: string): Line[] {
  const a = before.split("\n"),
    b = after.split("\n");
  let head = 0,
    tail = 0;
  while (head < a.length && head < b.length && a[head] === b[head]) head++;
  while (tail < a.length - head && tail < b.length - head && a[a.length - 1 - tail] === b[b.length - 1 - tail]) tail++;
  const n = a.length - head - tail,
    m = b.length - head - tail;
  // ponytail: a full table, so time and memory grow with changed lines squared. Use Myers' method past a few thousand.
  const best = Array.from({ length: n + 1 }, () => new Uint32Array(m + 1));
  for (let i = n - 1; i >= 0; i--)
    for (let j = m - 1; j >= 0; j--)
      best[i][j] =
        a[head + i] === b[head + j] ? best[i + 1][j + 1] + 1 : Math.max(best[i + 1][j], best[i][j + 1]);
  const out: Line[] = a.slice(0, head).map((text, i) => ({ kind: "same", text, old: i + 1, now: i + 1 }));
  let i = 0,
    j = 0;
  while (i < n || j < m) {
    const old = head + i + 1,
      now = head + j + 1;
    if (i < n && j < m && a[old - 1] === b[now - 1]) {
      out.push({ kind: "same", text: a[old - 1], old, now });
      i++;
      j++;
    } else if (i < n && (j === m || best[i + 1][j] >= best[i][j + 1])) {
      out.push({ kind: "remove", text: a[old - 1], old });
      i++;
    } else {
      out.push({ kind: "add", text: b[now - 1], now });
      j++;
    }
  }
  for (let t = tail; t > 0; t--)
    out.push({ kind: "same", text: a[a.length - t], old: a.length - t + 1, now: b.length - t + 1 });
  return out;
}

type Row = Line | { fold: Line[]; id: number };
/** Hides long runs of unchanged lines, keeping a few around each change. */
function folded(lines: Line[], keep: number): Row[] {
  const near = new Uint8Array(lines.length);
  lines.forEach((l, i) => {
    if (l.kind !== "same") near.fill(1, Math.max(0, i - keep), i + keep + 1);
  });
  const out: Row[] = [];
  for (let i = 0; i < lines.length; i++) {
    if (near[i]) {
      out.push(lines[i]);
      continue;
    }
    const from = i;
    while (i + 1 < lines.length && !near[i + 1]) i++;
    const run = lines.slice(from, i + 1);
    if (run.length > 2) out.push({ fold: run, id: from });
    else out.push(...run);
  }
  return out;
}

const tone = { same: "", add: "bg-success/12", remove: "bg-destructive/12" };
const sign = { same: " ", add: "+", remove: "−" };
const spoken = { same: "", add: "Added: ", remove: "Removed: " };

function Cell({ line, side }: { line?: Line; side?: "old" | "now" }) {
  const number = "w-10 shrink-0 pe-2.5 text-end text-muted-foreground/70 select-none";
  if (!line) return <div aria-hidden className="bg-muted/50" />;
  return (
    <div className={cn("flex min-w-0", tone[line.kind])}>
      {side !== "now" && <span aria-hidden className={number}>{line.old}</span>}
      {side !== "old" && <span aria-hidden className={number}>{line.now}</span>}
      <span
        aria-hidden
        className={cn(
          "w-4 shrink-0 select-none",
          line.kind === "add" ? "text-success" : line.kind === "remove" && "text-destructive",
        )}
      >
        {sign[line.kind]}
      </span>
      <span className="min-w-0 flex-1 pe-3 break-words whitespace-pre-wrap">
        {spoken[line.kind] && <span className="sr-only select-none">{spoken[line.kind]}</span>}
        {line.text || " "}
      </span>
    </div>
  );
}

/** What changed between two versions of a text, in one column or two. */
export function DiffViewer({
  before,
  after,
  title,
  view,
  context = 3,
  className,
}: {
  before: string;
  after: string;
  title?: string;
  /** Fixes the layout. Leave it out to let people switch. */
  view?: "unified" | "split";
  /** Unchanged lines kept around each change. */
  context?: number;
  className?: string;
}) {
  const [chosen, setChosen] = useState<string>("unified");
  const [opened, setOpened] = useState<number[]>([]);
  const lines = useMemo(() => compare(before, after), [before, after]);
  const rows = useMemo(() => folded(lines, context), [lines, context]);
  const split = (view ?? chosen) === "split";
  const count = (kind: Line["kind"]) => lines.filter((l) => l.kind === kind).length;

  const show = (list: Line[]) => {
    if (!split) return list.map((l, i) => <Cell key={i} line={l} />);
    // Removed lines sit beside the added lines that replaced them.
    const pairs: [Line?, Line?][] = [];
    for (let i = 0; i < list.length; ) {
      if (list[i].kind === "same") {
        pairs.push([list[i], list[i]]);
        i++;
        continue;
      }
      const block: Line[] = [];
      while (i < list.length && list[i].kind !== "same") block.push(list[i++]);
      const gone = block.filter((l) => l.kind === "remove"),
        added = block.filter((l) => l.kind === "add");
      for (let k = 0; k < Math.max(gone.length, added.length); k++) pairs.push([gone[k], added[k]]);
    }
    return pairs.map(([l, r], i) => (
      <div key={i} className="grid grid-cols-2 divide-x divide-border">
        <Cell line={l} side="old" />
        <Cell line={r} side="now" />
      </div>
    ));
  };
  // Lines between folds are drawn together, so split pairs can form.
  const parts: (Line[] | Extract<Row, { fold: Line[] }>)[] = [];
  for (const r of rows) {
    const last = parts.at(-1);
    if ("fold" in r) parts.push(r);
    else if (Array.isArray(last)) last.push(r);
    else parts.push([r]);
  }
  return (
    <section aria-label={title ? `Changes to ${title}` : "Changes"} className={cn("w-full overflow-hidden rounded-lg bg-card shadow-raised", className)}>
      <header className="flex min-h-11 items-center gap-3 border-b border-border ps-4 pe-1.5 text-[13px]">
        <span className="min-w-0 truncate text-muted-foreground">{title}</span>
        <span className="flex gap-2 font-medium tabular-nums">
          <span className="text-success" aria-label={`${count("add")} added`}>+{count("add")}</span>
          <span className="text-destructive" aria-label={`${count("remove")} removed`}>−{count("remove")}</span>
        </span>
        {!view && (
          <ToggleGroup
            label="Layout"
            className="ms-auto"
            value={[chosen]}
            onValueChange={(v) => v[0] && setChosen(v[0])}
            options={[
              { value: "unified", label: "One" },
              { value: "split", label: "Two" },
            ]}
          />
        )}
      </header>
      <div tabIndex={0} role="group" aria-label="Changed lines" className="max-h-105 overflow-auto font-mono text-[13px] leading-5.5 -outline-offset-2!">
        {parts.map((p, i) =>
          Array.isArray(p) ? (
            <div key={i}>{show(p)}</div>
          ) : opened.includes(p.id) ? (
            <div key={i} className="animate-fade">{show(p.fold)}</div>
          ) : (
            <button
              key={i}
              type="button"
              onClick={() => setOpened([...opened, p.id])}
              className="block w-full bg-muted/60 py-1 text-center font-sans text-xs text-muted-foreground -outline-offset-2! transition-colors duration-200 hover:bg-accent hover:text-foreground"
            >
              Show {p.fold.length} unchanged lines
            </button>
          ),
        )}
        {!count("add") && !count("remove") && <p className="p-6 text-center font-sans text-muted-foreground">No changes</p>}
      </div>
    </section>
  );
}

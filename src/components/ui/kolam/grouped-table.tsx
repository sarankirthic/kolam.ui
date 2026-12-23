"use client";
import { type ReactNode, useState } from "react";
import { TbChevronRight } from "react-icons/tb";
import { type Column } from "@/components/ui/kolam/table";
import { cn } from "@/lib/utils";

/** Rows collected under headings that fold, each with its own summary. */
export function GroupedTable<T>({
  columns,
  rows,
  rowId,
  groupBy,
  summary,
  caption,
  className,
}: {
  columns: Column<T>[];
  rows: T[];
  rowId: (r: T) => string;
  groupBy: (r: T) => string;
  summary?: (rows: T[]) => ReactNode;
  caption: string;
  className?: string;
}) {
  const [closed, setClosed] = useState<string[]>([]);
  const groups = [...new Set(rows.map(groupBy))];
  return (
    <div className={cn("w-full overflow-x-auto rounded-lg bg-card shadow-raised", className)}>
      <table className="w-full border-collapse text-sm">
        <caption className="sr-only">{caption}</caption>
        <thead>
          <tr className="border-b border-border">
            {columns.map((c) => (
              <th
                key={c.key}
                scope="col"
                className={cn(
                  "h-10 px-3 font-medium text-muted-foreground",
                  c.align === "end" ? "text-end" : "text-start",
                )}
              >
                {c.header}
              </th>
            ))}
          </tr>
        </thead>
        {groups.map((g) => {
          const mine = rows.filter((r) => groupBy(r) === g),
            open = !closed.includes(g);
          return (
            <tbody key={g} className="border-b border-border last:border-0">
              <tr className="bg-muted/50">
                <th scope="rowgroup" colSpan={columns.length} className="px-3 py-1.5 text-start font-medium">
                  <span className="flex items-center justify-between gap-3">
                    <button
                      type="button"
                      aria-expanded={open}
                      onClick={() => setClosed(open ? [...closed, g] : closed.filter((x) => x !== g))}
                      className="flex items-center gap-2 rounded"
                    >
                      <TbChevronRight
                        size={14}
                        className={cn("transition-[rotate] duration-220 ease-spring", open && "rotate-90")}
                      />
                      {g}
                      <span className="font-normal text-muted-foreground tabular-nums">{mine.length}</span>
                    </button>
                    <span className="font-normal text-muted-foreground tabular-nums">{summary?.(mine)}</span>
                  </span>
                </th>
              </tr>
              {open &&
                mine.map((r, i) => (
                  <tr key={rowId(r)} className="animate-rise border-t border-border/60">
                    {columns.map((c) => (
                      <td key={c.key} className={cn("h-10 px-3", c.align === "end" && "text-end tabular-nums")}>
                        {c.cell ? c.cell(r) : String((r as Record<string, unknown>)[c.key] ?? "")}
                      </td>
                    ))}
                  </tr>
                ))}
            </tbody>
          );
        })}
      </table>
    </div>
  );
}

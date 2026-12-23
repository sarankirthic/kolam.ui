"use client";
import { type ReactNode, useState } from "react";
import { TbArrowUp, TbSelector } from "react-icons/tb";
import { Checkbox } from "@/components/ui/kolam/checkbox";
import { useFlip } from "@/lib/kolam/motion";
import { cn } from "@/lib/utils";

export type Column<T> = {
  key: string;
  header: string;
  cell?: (row: T) => ReactNode;
  sortBy?: (row: T) => string | number;
  align?: "start" | "end";
  width?: string;
};
/** Sorts and selects on its own. Give each row a stable id with `rowId`. */
export function Table<T>({
  columns,
  rows,
  rowId,
  caption,
  selected,
  onSelectedChange,
  empty = "Nothing here yet",
  className,
}: {
  columns: Column<T>[];
  rows: T[];
  rowId: (row: T) => string;
  caption: string;
  selected?: string[];
  onSelectedChange?: (ids: string[]) => void;
  empty?: ReactNode;
  className?: string;
}) {
  const [sort, setSort] = useState<{ key: string; dir: 1 | -1 } | null>(null);
  const col = columns.find((c) => c.key === sort?.key);
  const data =
    sort && col?.sortBy
      ? [...rows].sort((a, b) => {
          const x = col.sortBy!(a),
            y = col.sortBy!(b);
          return (
            (typeof x === "number" && typeof y === "number"
              ? x - y
              : String(x).localeCompare(String(y), undefined, { numeric: true })) * sort.dir
          );
        })
      : rows;
  const body = useFlip<HTMLTableSectionElement>();
  const picking = !!onSelectedChange,
    on = selected ?? [];
  return (
    <div className={cn("w-full overflow-x-auto rounded-lg bg-card shadow-raised", className)}>
      <table className="w-full border-collapse text-sm">
        <caption className="sr-only">{caption}</caption>
        <thead>
          <tr className="border-b border-border">
            {picking && (
              <th className="w-10 ps-3">
                <Checkbox
                  className="flex"
                  aria-label="Select all rows"
                  checked={!!rows.length && on.length === rows.length}
                  indeterminate={on.length > 0 && on.length < rows.length}
                  onChange={() => onSelectedChange(on.length === rows.length ? [] : rows.map(rowId))}
                />
              </th>
            )}
            {columns.map((c) => (
              <th
                key={c.key}
                scope="col"
                style={{ width: c.width }}
                aria-sort={sort?.key === c.key ? (sort.dir > 0 ? "ascending" : "descending") : undefined}
                className={cn(
                  "h-10 px-3 font-medium whitespace-nowrap text-muted-foreground",
                  c.align === "end" ? "text-end" : "text-start",
                )}
              >
                {c.sortBy ? (
                  <button
                    type="button"
                    onClick={() =>
                      setSort(
                        sort?.key !== c.key ? { key: c.key, dir: 1 } : sort.dir === 1 ? { key: c.key, dir: -1 } : null,
                      )
                    }
                    className="inline-flex items-center gap-1 rounded hover:text-foreground"
                  >
                    {c.header}
                    {sort?.key === c.key ? (
                      <TbArrowUp
                        size={13}
                        className={cn(
                          "animate-pop transition-[rotate] duration-220 ease-spring",
                          sort.dir < 0 && "rotate-180",
                        )}
                      />
                    ) : (
                      <TbSelector size={13} className="opacity-50" />
                    )}
                  </button>
                ) : (
                  c.header
                )}
              </th>
            ))}
          </tr>
        </thead>
        <tbody ref={body} className="stagger">
          {data.map((r) => {
            const id = rowId(r),
              sel = on.includes(id);
            return (
              <tr
                key={id}
                data-flip={id}
                aria-selected={picking ? sel : undefined}
                className={cn(
                  "border-b border-border transition-colors last:border-0 hover:bg-muted/50",
                  sel && "bg-secondary/50",
                )}
              >
                {picking && (
                  <td className="ps-3">
                    <Checkbox
                      className="flex"
                      aria-label={`Select row ${id}`}
                      checked={sel}
                      onChange={() => onSelectedChange(sel ? on.filter((x) => x !== id) : [...on, id])}
                    />
                  </td>
                )}
                {columns.map((c) => (
                  <td key={c.key} className={cn("h-12 px-3", c.align === "end" && "text-end tabular-nums")}>
                    {c.cell ? c.cell(r) : String((r as Record<string, unknown>)[c.key] ?? "")}
                  </td>
                ))}
              </tr>
            );
          })}
          {!data.length && (
            <tr>
              <td colSpan={columns.length + (picking ? 1 : 0)} className="py-10 text-center text-muted-foreground">
                {empty}
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}

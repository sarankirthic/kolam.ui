"use client";
import { useState } from "react";
import { TbChevronLeft, TbChevronRight, TbSearch } from "react-icons/tb";
import { Button } from "@/components/ui/kolam/button";
import { Checkbox } from "@/components/ui/kolam/checkbox";
import { Input } from "@/components/ui/kolam/input";
import { cn } from "@/lib/utils";
import { useControlled } from "@/lib/kolam/utils";

type TransferItem = { value: string; label: string; hint?: string };

function Side({
  title,
  items,
  ticked,
  onTick,
}: {
  title: string;
  items: TransferItem[];
  ticked: string[];
  onTick: (values: string[]) => void;
}) {
  const [query, setQuery] = useState("");
  const found = items.filter((i) => `${i.label} ${i.hint ?? ""}`.toLowerCase().includes(query.trim().toLowerCase()));
  const on = found.filter((i) => ticked.includes(i.value)).length;
  return (
    <section aria-label={title} className="flex h-80 min-w-0 flex-col rounded-lg bg-card shadow-raised">
      <div className="flex h-11 shrink-0 items-center gap-2 border-b border-border px-3.5">
        <Checkbox
          label={<span className="font-medium">{title}</span>}
          disabled={!found.length}
          checked={found.length > 0 && on === found.length}
          indeterminate={on > 0 && on < found.length}
          onChange={() => {
            const names = found.map((i) => i.value);
            onTick(on === found.length ? ticked.filter((v) => !names.includes(v)) : [...new Set([...ticked, ...names])]);
          }}
        />
        <span className="ms-auto text-[13px] text-muted-foreground tabular-nums">{on ? `${on} of ${items.length}` : items.length}</span>
      </div>
      <div className="p-2">
        <Input start={<TbSearch />} aria-label={`Search ${title}`} placeholder="Search" value={query} onChange={(e) => setQuery(e.target.value)} />
      </div>
      <ul className="min-h-0 flex-1 overflow-y-auto px-2 pb-2">
        {found.map((i) => (
          <li key={i.value} className="animate-fade rounded-sm px-1.5 py-1.5 transition-colors duration-150 hover:bg-muted">
            <Checkbox
              label={i.label}
              description={i.hint}
              checked={ticked.includes(i.value)}
              onChange={() => onTick(ticked.includes(i.value) ? ticked.filter((v) => v !== i.value) : [...ticked, i.value])}
            />
          </li>
        ))}
        {!found.length && <li className="py-8 text-center text-[13px] text-muted-foreground">{query ? "Nothing matches" : "Nothing here"}</li>}
      </ul>
    </section>
  );
}

/** Move items between two lists. For choosing many things while still seeing what is left. */
export function TransferList({
  items,
  value,
  defaultValue = [],
  onValueChange,
  from = "Available",
  to = "Chosen",
  className,
}: {
  items: { value: string; label: string; hint?: string }[];
  /** The values on the right, in the order they were moved. */
  value?: string[];
  defaultValue?: string[];
  onValueChange?: (v: string[]) => void;
  /** Titles of the two lists. */
  from?: string;
  to?: string;
  className?: string;
}) {
  const [chosen, set] = useControlled(value, defaultValue, onValueChange);
  const [ticked, setTicked] = useState<string[]>([]);
  const left = items.filter((i) => !chosen.includes(i.value));
  const right = chosen.map((v) => items.find((i) => i.value === v)).filter((i): i is TransferItem => !!i);
  const add = left.filter((i) => ticked.includes(i.value)).map((i) => i.value),
    drop = right.filter((i) => ticked.includes(i.value)).map((i) => i.value);
  const move = (values: string[], next: string[]) => {
    set(next);
    setTicked(ticked.filter((v) => !values.includes(v)));
  };
  return (
    <div className={cn("@container w-full text-sm", className)}>
      <div className="grid items-center gap-3 @md:grid-cols-[1fr_auto_1fr]">
        <Side title={from} items={left} ticked={ticked} onTick={setTicked} />
        <div className="flex justify-center gap-2 @md:flex-col">
          <Button size="icon" variant="secondary" disabled={!add.length} aria-label={`Move ${add.length} to ${to}`} onClick={() => move(add, [...chosen, ...add])}>
            <TbChevronRight className="@max-md:rotate-90 rtl:rotate-180" />
          </Button>
          <Button
            size="icon"
            variant="secondary"
            disabled={!drop.length}
            aria-label={`Move ${drop.length} to ${from}`}
            onClick={() =>
              move(
                drop,
                chosen.filter((v) => !drop.includes(v)),
              )
            }
          >
            <TbChevronLeft className="@max-md:rotate-90 rtl:rotate-180" />
          </Button>
        </div>
        <Side title={to} items={right} ticked={ticked} onTick={setTicked} />
      </div>
    </div>
  );
}

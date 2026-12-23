"use client";
import { useMemo, useState } from "react";
import { TbChevronDown, TbSearch } from "react-icons/tb";
import { Avatar } from "@/components/ui/kolam/avatar";
import { Badge, type BadgeTone } from "@/components/ui/kolam/badge";
import { Button } from "@/components/ui/kolam/button";
import { DropdownMenu, type MenuItem } from "@/components/ui/kolam/dropdown-menu";
import { FilterChips, type FilterValue } from "@/components/ui/kolam/filter-chips";
import { Input } from "@/components/ui/kolam/input";
import { Table } from "@/components/ui/kolam/table";
import { Roll } from "@/lib/kolam/motion";
import { cn } from "@/lib/utils";

export type Contact = {
  id: string;
  name: string;
  company: string;
  email: string;
  stage: string;
  value: number;
  lastContact: string;
};
const stageTone: Record<string, BadgeTone> = {
  Lead: "neutral",
  Qualified: "primary",
  Proposal: "warning",
  Won: "success",
  Lost: "error",
};
/** Search, filter by stage, edit a stage in place, and act on several contacts at once. */
export function CrmTable({
  contacts,
  onChange,
  stages = Object.keys(stageTone),
  currency = "INR",
  className,
}: {
  contacts: Contact[];
  onChange?: (c: Contact[]) => void;
  stages?: string[];
  currency?: string;
  className?: string;
}) {
  const [rows, setRows] = useState(contacts);
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<FilterValue>({});
  const [selected, setSelected] = useState<string[]>([]);
  const update = (next: Contact[]) => {
    setRows(next);
    onChange?.(next);
  };
  const setStage = (ids: string[], stage: string) =>
    update(rows.map((r) => (ids.includes(r.id) ? { ...r, stage } : r)));
  const shown = rows.filter(
    (r) =>
      `${r.name} ${r.company} ${r.email}`.toLowerCase().includes(query.toLowerCase()) &&
      (!filter.stage?.length || filter.stage.includes(r.stage)),
  );
  const picked = selected.filter((id) => shown.some((r) => r.id === id));
  const formatter = useMemo(
    () => new Intl.NumberFormat("en-IN", { style: "currency", currency, maximumFractionDigits: 0 }),
    [currency],
  );
  const money = (n: number) => formatter.format(n);
  const stageItems = (ids: string[]): MenuItem[] => stages.map((s) => ({ label: s, onSelect: () => setStage(ids, s) }));
  return (
    <div className={cn("grid w-full gap-3", className)}>
      <div className="flex min-h-9 flex-wrap items-center gap-2">
        {picked.length ? (
          <>
            <span className="animate-rise text-sm font-medium">
              <Roll>{picked.length}</Roll> selected
            </span>
            <DropdownMenu
              trigger={
                <Button variant="outline" size="sm" className="animate-rise">
                  Move to stage
                  <TbChevronDown />
                </Button>
              }
              items={stageItems(picked)}
            />
            <Button
              variant="ghost"
              size="sm"
              className="animate-rise text-destructive"
              onClick={() => {
                update(rows.filter((r) => !picked.includes(r.id)));
                setSelected([]);
              }}
            >
              Delete
            </Button>
          </>
        ) : (
          <>
            <div className="w-56 animate-fade">
              <Input
                type="search"
                aria-label="Search contacts"
                placeholder="Search contacts"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                start={<TbSearch />}
              />
            </div>
            <FilterChips
              filters={[{ id: "stage", label: "Stage", options: stages.map((s) => ({ value: s, label: s })) }]}
              value={filter}
              onValueChange={setFilter}
            />
          </>
        )}
      </div>
      <Table
        caption="Contacts"
        rows={shown}
        rowId={(r) => r.id}
        selected={picked}
        onSelectedChange={setSelected}
        empty="No contacts match. Clear the search or filters."
        columns={[
          {
            key: "name",
            header: "Contact",
            sortBy: (r) => r.name,
            cell: (r) => (
              <span className="flex items-center gap-2.5 whitespace-nowrap">
                <Avatar name={r.name} size={28} />
                <span>
                  <span className="block font-medium">{r.name}</span>
                  <a href={`mailto:${r.email}`} className="text-[13px] text-muted-foreground hover:underline">
                    {r.email}
                  </a>
                </span>
              </span>
            ),
          },
          { key: "company", header: "Company", sortBy: (r) => r.company },
          {
            key: "stage",
            header: "Stage",
            sortBy: (r) => stages.indexOf(r.stage),
            cell: (r) => (
              <DropdownMenu
                trigger={
                  <button type="button" aria-label={`Stage for ${r.name}: ${r.stage}`} className="rounded">
                    <Badge tone={stageTone[r.stage] ?? "neutral"}>
                      {r.stage}
                      <TbChevronDown size={12} />
                    </Badge>
                  </button>
                }
                items={stageItems([r.id])}
              />
            ),
          },
          { key: "value", header: "Value", align: "end", sortBy: (r) => r.value, cell: (r) => money(r.value) },
          {
            key: "lastContact",
            header: "Last contact",
            align: "end",
            sortBy: (r) => r.lastContact,
            cell: (r) => new Date(r.lastContact).toLocaleDateString(undefined, { day: "numeric", month: "short" }),
          },
        ]}
      />
      <p className="text-[13px] text-muted-foreground">
        {shown.length} contacts worth <Roll>{money(shown.reduce((a, r) => a + r.value, 0))}</Roll>
      </p>
    </div>
  );
}

"use client";
import { TbPlus, TbX } from "react-icons/tb";
import { Button } from "@/components/ui/kolam/button";
import { Input } from "@/components/ui/kolam/input";
import { Select } from "@/components/ui/kolam/select";
import { cn } from "@/lib/utils";
import { useControlled } from "@/lib/kolam/utils";

export type QueryField = { id: string; label: string; type: "text" | "number" | "date" | "choice"; options?: { value: string; label: string }[] };
export type QueryRule = { id: string; field: string; op: string; value: string };
export type Query = { match: "all" | "any"; rules: QueryRule[] };

const OPS: Record<QueryField["type"], { value: string; label: string }[]> = {
  text: [
    { value: "contains", label: "contains" },
    { value: "is", label: "is" },
    { value: "is-not", label: "is not" },
    { value: "empty", label: "is empty" },
  ],
  number: [
    { value: "is", label: "is" },
    { value: "more", label: "is more than" },
    { value: "less", label: "is less than" },
  ],
  date: [
    { value: "is", label: "is on" },
    { value: "more", label: "is after" },
    { value: "less", label: "is before" },
  ],
  choice: [
    { value: "is", label: "is" },
    { value: "is-not", label: "is not" },
  ],
};
let made = 0;
const newRule = (f: QueryField): QueryRule => ({ id: `rule-${++made}`, field: f.id, op: OPS[f.type][0].value, value: "" });

/** Tests one record against a query. Rules that are not filled in yet are skipped. */
export function matchesQuery(record: Record<string, string | number>, query: Query, fields: QueryField[]) {
  const results = query.rules
    .filter((r) => r.op === "empty" || r.value !== "")
    .map((r) => {
      const numeric = fields.find((f) => f.id === r.field)?.type === "number";
      const has = record[r.field] ?? "";
      const a = numeric ? Number(has) : String(has).toLowerCase(),
        b = numeric ? Number(r.value) : r.value.toLowerCase();
      // An empty record has no number or date to compare.
      if (r.op === "empty") return has === "";
      if (r.op === "contains") return String(a).includes(String(b));
      if (r.op === "is-not") return a !== b;
      if (has === "") return false;
      return r.op === "more" ? a > b : r.op === "less" ? a < b : a === b;
    });
  return !results.length || (query.match === "all" ? results.every(Boolean) : results.some(Boolean));
}

/** Build a filter from rules. Pair it with `matchesQuery`, or send the query to your server. */
export function QueryBuilder({
  fields,
  value,
  defaultValue = { match: "all", rules: [] },
  onValueChange,
  className,
}: {
  fields: QueryField[];
  value?: Query;
  defaultValue?: Query;
  onValueChange?: (q: Query) => void;
  className?: string;
}) {
  const [query, set] = useControlled(value, defaultValue, onValueChange);
  const change = (id: string, next: Partial<QueryRule>) => set({ ...query, rules: query.rules.map((r) => (r.id === id ? { ...r, ...next } : r)) });
  return (
    <div role="group" aria-label="Filter rules" className={cn("@container grid w-full gap-3 rounded-lg bg-card p-4 text-sm shadow-raised", className)}>
      {query.rules.map((rule, i) => {
        const field = fields.find((f) => f.id === rule.field) ?? fields[0];
        return (
          <div key={rule.id} role="group" aria-label={`Rule ${i + 1}`} className="grid animate-rise grid-cols-[1fr_2rem] items-center gap-2 @max-lg:[&>*:nth-child(-n+3)]:col-span-2 @lg:grid-cols-[5.25rem_1fr_1fr_1.2fr_2rem]">
            {i === 1 ? (
              <Select
                label="Match"
                value={query.match}
                onValueChange={(m) => set({ ...query, match: m as Query["match"] })}
                options={[
                  { value: "all", label: "and" },
                  { value: "any", label: "or" },
                ]}
              />
            ) : (
              <span className="px-1 text-muted-foreground">{i === 0 ? "Where" : query.match === "all" ? "and" : "or"}</span>
            )}
            <Select
              label="Field"
              value={field.id}
              options={fields.map((f) => ({ value: f.id, label: f.label }))}
              onValueChange={(id) => {
                const next = fields.find((f) => f.id === id)!;
                change(rule.id, { field: id, op: OPS[next.type][0].value, value: "" });
              }}
            />
            <Select label="Condition" value={rule.op} options={OPS[field.type]} onValueChange={(op) => change(rule.id, { op })} />
            {rule.op === "empty" ? (
              <span />
            ) : field.type === "choice" ? (
              <Select label="Value" value={rule.value} placeholder="Choose" options={field.options ?? []} onValueChange={(v) => change(rule.id, { value: v })} />
            ) : (
              <Input
                aria-label={`${field.label} value`}
                type={field.type}
                value={rule.value}
                placeholder={field.type === "text" ? "Type a value" : undefined}
                onChange={(e) => change(rule.id, { value: e.target.value })}
              />
            )}
            <button
              type="button"
              aria-label={`Remove rule ${i + 1}`}
              onClick={() => set({ ...query, rules: query.rules.filter((r) => r.id !== rule.id) })}
              className="grid size-8 place-items-center rounded-sm text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
            >
              <TbX />
            </button>
          </div>
        );
      })}
      <div className="flex gap-2">
        <Button variant="secondary" size="sm" onClick={() => set({ ...query, rules: [...query.rules, newRule(fields[0])] })}>
          <TbPlus />
          Add a rule
        </Button>
        {query.rules.length > 0 && (
          <Button variant="ghost" size="sm" onClick={() => set({ ...query, rules: [] })}>
            Clear
          </Button>
        )}
      </div>
    </div>
  );
}

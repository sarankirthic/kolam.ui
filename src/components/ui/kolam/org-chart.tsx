"use client";
import { useState } from "react";
import { TbChevronDown } from "react-icons/tb";
import { Avatar } from "@/components/ui/kolam/avatar";
import { cn } from "@/lib/utils";

export type OrgPerson = { id: string; name: string; role?: string; src?: string; reports?: OrgPerson[] };

const count = (p: OrgPerson): number => (p.reports ?? []).reduce((n, r) => n + 1 + count(r), 0);

/** Who reports to whom. Fold a team with the number under its lead. */
export function OrgChart({
  root,
  label = "Organisation chart",
  defaultClosed = [],
  onSelect,
  className,
}: {
  root: OrgPerson;
  label?: string;
  /** Ids of the people whose teams start folded. */
  defaultClosed?: string[];
  onSelect?: (person: OrgPerson) => void;
  className?: string;
}) {
  const [closed, setClosed] = useState(() => new Set(defaultClosed));
  const toggle = (id: string) => {
    const next = new Set(closed);
    if (!next.delete(id)) next.add(id);
    setClosed(next);
  };
  const node = (p: OrgPerson, at: "only" | "first" | "middle" | "last") => {
    const open = !closed.has(p.id),
      team = p.reports ?? [];
    const Card = onSelect ? "button" : "div";
    return (
      <li key={p.id} className="relative flex flex-col items-center px-2">
        {/* The line up to the lead, and the shared line across the team. */}
        {p !== root && (
          <span aria-hidden className="relative h-5 w-full">
            <span className="absolute inset-y-0 left-1/2 w-px bg-input" />
            {at !== "only" && (
              <span className={cn("absolute top-0 h-px bg-input", at === "first" ? "start-1/2 -end-2" : at === "last" ? "-start-2 end-1/2" : "-inset-x-2")} />
            )}
          </span>
        )}
        <Card
          {...(onSelect ? { type: "button" as const, onClick: () => onSelect(p) } : {})}
          className={cn(
            "flex w-44 items-center gap-2.5 rounded-lg bg-card p-2.5 text-start text-sm shadow-raised",
            onSelect && "transition-[background-color,scale] duration-200 ease-spring hover:bg-muted active:scale-97",
          )}
        >
          <Avatar name={p.name} src={p.src} size={32} />
          <span className="min-w-0">
            <span className="block truncate font-medium">{p.name}</span>
            {p.role && <span className="block truncate text-xs text-muted-foreground">{p.role}</span>}
          </span>
        </Card>
        {team.length > 0 && (
          <>
            <span aria-hidden className="h-2 w-px bg-input" />
            <button
              type="button"
              aria-expanded={open}
              aria-label={`${open ? "Hide" : "Show"} the team of ${p.name}, ${count(p)} people`}
              onClick={() => toggle(p.id)}
              className="inline-flex h-6 items-center gap-0.5 rounded-full bg-secondary ps-2.5 pe-1.5 text-xs font-medium tabular-nums transition-[background-color,scale] duration-200 hover:bg-accent active:scale-95"
            >
              {count(p)}
              <TbChevronDown aria-hidden className={cn("transition-[rotate] duration-200 ease-spring", !open && "-rotate-90")} />
            </button>
            {open && (
              <>
                <span aria-hidden className="h-3 w-px bg-input" />
                <ul className="flex animate-rise">
                  {team.map((r, i) => node(r, team.length === 1 ? "only" : i === 0 ? "first" : i === team.length - 1 ? "last" : "middle"))}
                </ul>
              </>
            )}
          </>
        )}
      </li>
    );
  };
  return (
    <div role="group" aria-label={label} tabIndex={0} className={cn("w-full overflow-x-auto", className)}>
      <ul className="mx-auto flex w-max p-2">{node(root, "only")}</ul>
    </div>
  );
}

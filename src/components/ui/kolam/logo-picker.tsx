"use client";
import { type ReactNode, useId, useState } from "react";
import { TbSearch } from "react-icons/tb";
import { Input } from "@/components/ui/kolam/input";
import { Glide } from "@/lib/kolam/motion";
import { cn } from "@/lib/utils";
import { useControlled } from "@/lib/kolam/utils";

export function LogoPicker({
  logos,
  value,
  defaultValue = "",
  onValueChange,
  label,
  className,
}: {
  logos: { id: string; name: string; logo: ReactNode }[];
  value?: string;
  defaultValue?: string;
  onValueChange?: (id: string) => void;
  label: string;
  className?: string;
}) {
  const [current, set] = useControlled(value, defaultValue, onValueChange);
  const [query, setQuery] = useState("");
  const name = useId();
  const found = logos.filter((l) => l.name.toLowerCase().includes(query.toLowerCase()));
  return (
    <div className={cn("grid w-full gap-3", className)}>
      <Input
        type="search"
        aria-label="Search logos"
        placeholder="Search"
        start={<TbSearch />}
        value={query}
        onChange={(e) => setQuery(e.target.value)}
      />
      <div
        role="radiogroup"
        aria-label={label}
        className="relative isolate grid grid-cols-[repeat(auto-fill,minmax(5.5rem,1fr))] gap-2"
      >
        <Glide to="label:has(:checked)" className="z-1 rounded-lg shadow-[inset_0_0_0_1.5px_var(--primary)]" />
        {found.map((l) => (
          <label
            key={l.id}
            className="group grid animate-pop justify-items-center gap-2 rounded-lg bg-card shadow-raised px-2 py-3 text-center text-[13px] transition-colors hover:bg-muted has-focus-visible:outline-2 has-focus-visible:outline-ring"
          >
            <input type="radio" className="sr-only" name={name} checked={current === l.id} onChange={() => set(l.id)} />
            <span className="text-2xl transition-[scale,rotate] duration-240 ease-spring group-hover:scale-105 group-has-checked:scale-107">
              {l.logo}
            </span>
            {l.name}
          </label>
        ))}
      </div>
      {!found.length && <p className="py-4 text-center text-sm text-muted-foreground">No logo called "{query}"</p>}
    </div>
  );
}

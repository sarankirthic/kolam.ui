"use client";
import { type ReactNode, useState } from "react";
import { TbArrowsLeftRight } from "react-icons/tb";
import { Button } from "@/components/ui/kolam/button";
import { Input } from "@/components/ui/kolam/input";
import { Select } from "@/components/ui/kolam/select";
import { Roll } from "@/lib/kolam/motion";
import { cn } from "@/lib/utils";

export type Unit = { id: string; label: string; perBase: number };
/** `perBase` is how many of this unit equal one of the base unit. For money, pass your own rates. */
export function Conversion({
  units,
  defaultFrom,
  defaultTo,
  defaultValue = 1,
  note,
  className,
}: {
  units: Unit[];
  defaultFrom: string;
  defaultTo: string;
  defaultValue?: number;
  note?: ReactNode;
  className?: string;
}) {
  const [turns, setTurns] = useState(0);
  const [from, setFrom] = useState(defaultFrom),
    [to, setTo] = useState(defaultTo),
    [raw, setRaw] = useState(String(defaultValue));
  const a = units.find((u) => u.id === from)!,
    b = units.find((u) => u.id === to)!,
    n = parseFloat(raw.replace(/,/g, "")),
    out = (n / a.perBase) * b.perBase;
  const show = (x: number) =>
    Number.isFinite(x) ? x.toLocaleString("en-IN", { maximumFractionDigits: Math.abs(x) < 1 ? 6 : 2 }) : "";
  const options = units.map((u) => ({ value: u.id, label: u.label }));
  return (
    <div className={cn("w-full max-w-md rounded-xl bg-card shadow-raised p-5", className)}>
      <div className="grid grid-cols-[1fr_auto_1fr] items-end gap-2">
        <div className="grid gap-2">
          <Select
            label="From"
            options={options}
            value={from}
            onValueChange={(v) => {
              if (v === to) setTo(from);
              setFrom(v);
            }}
          />
          <Input
            aria-label="Amount"
            inputMode="decimal"
            value={raw}
            onChange={(e) => setRaw(e.target.value)}
            aria-invalid={Number.isNaN(n) || undefined}
            className="h-12 text-xl tabular-nums"
          />
        </div>
        <Button
          variant="ghost"
          size="icon"
          aria-label="Swap units"
          className="mb-1.5"
          onClick={() => {
            setTurns(turns + 1);
            setFrom(to);
            setTo(from);
            if (Number.isFinite(out)) setRaw(String(+out.toPrecision(8)));
          }}
        >
          <span
            className="inline-flex transition-[rotate] duration-260 ease-spring"
            style={{ rotate: `${turns * 180}deg` }}
          >
            <TbArrowsLeftRight />
          </span>
        </Button>
        <div className="grid gap-2">
          <Select
            label="To"
            options={options}
            value={to}
            onValueChange={(v) => {
              if (v === from) setFrom(to);
              setTo(v);
            }}
          />
          <output
            aria-live="polite"
            className="flex h-12 items-center overflow-hidden rounded-md bg-secondary px-3 text-xl font-semibold tabular-nums"
          >
            <Roll>{show(out)}</Roll>
          </output>
        </div>
      </div>
      <p key={from + to} className="animate-rise mt-3 text-[13px] text-muted-foreground">
        1 {a.id} = {show(b.perBase / a.perBase)} {b.id}
        {note && <>. {note}</>}
      </p>
    </div>
  );
}

"use client";
import { useState } from "react";
import { Slider } from "@/components/ui/kolam/slider";
import { Roll } from "@/lib/kolam/motion";
import { cn } from "@/lib/utils";

/** The equal monthly payment that clears a loan. `rate` is percent a year, charged on what is still owed. */
export function emiOf(amount: number, rate: number, months: number) {
  if (months <= 0) return 0;
  const r = rate / 1200;
  if (!r) return amount / months;
  const grown = (1 + r) ** months;
  return (amount * r * grown) / (grown - 1);
}
const rupees = (n: number) => `₹${Math.round(n).toLocaleString("en-IN")}`;
/** ₹25,00,000 as "₹25 lakh". */
const short = (n: number) => {
  const [size, word] = n >= 1e7 ? [1e7, "crore"] : [1e5, "lakh"];
  return n < 1e5 ? rupees(n) : `₹${(n / size).toLocaleString("en-IN", { maximumFractionDigits: 2 })} ${word}`;
};

/** Monthly payments on a loan, and how much of the total is interest. */
export function EmiCalculator({
  defaultAmount = 2500000,
  defaultRate = 8.5,
  defaultYears = 20,
  maxAmount = 10000000,
  maxYears = 30,
  title = "Loan payments",
  className,
}: {
  defaultAmount?: number;
  /** Percent a year. */
  defaultRate?: number;
  defaultYears?: number;
  maxAmount?: number;
  maxYears?: number;
  title?: string;
  className?: string;
}) {
  const [amount, setAmount] = useState(defaultAmount);
  const [rate, setRate] = useState(defaultRate);
  const [years, setYears] = useState(defaultYears);
  const emi = emiOf(amount, rate, years * 12);
  const total = emi * years * 12,
    interest = Math.max(0, total - amount);
  const part = total ? (amount / total) * 100 : 100;
  return (
    <section aria-label={title} className={cn("@container w-full rounded-xl bg-card p-5 text-sm shadow-raised", className)}>
      <h3 className="mb-5 font-semibold">{title}</h3>
      <div className="grid gap-7 @lg:grid-cols-2 @lg:gap-10">
        <div className="grid content-start gap-6">
          <Slider label="Loan amount" value={amount} onValueChange={setAmount} min={Math.min(50000, maxAmount)} max={maxAmount} step={50000} format={short} />
          <Slider label="Interest a year" value={rate} onValueChange={setRate} min={5} max={24} step={0.05} format={(n) => `${n}%`} />
          <Slider label="Time to repay" value={years} onValueChange={setYears} min={1} max={maxYears} format={(n) => `${n} ${n === 1 ? "year" : "years"}`} />
        </div>
        <div className="grid content-center gap-4">
          <div>
            <p className="text-muted-foreground">Each month</p>
            <Roll className="text-4xl font-semibold tracking-tight">{rupees(emi)}</Roll>
          </div>
          <div aria-hidden className="flex h-3 gap-0.5 overflow-hidden rounded-full">
            <span className="bg-(--chart-1) transition-[width] duration-220 ease-glide" style={{ width: `${part}%` }} />
            <span className="flex-1 bg-(--chart-2)" />
          </div>
          <dl className="grid gap-2 tabular-nums">
            {[
              ["Loan", amount, "var(--chart-1)"],
              ["Interest", interest, "var(--chart-2)"],
            ].map(([name, n, color]) => (
              <div key={name} className="flex items-center gap-2">
                <span aria-hidden className="size-2.5 rounded-[3px]" style={{ background: color as string }} />
                <dt>{name}</dt>
                <dd className="ms-auto">{rupees(n as number)}</dd>
              </div>
            ))}
            <div className="flex justify-between border-t border-border pt-2 font-semibold">
              <dt>You repay</dt>
              <dd>{rupees(total)}</dd>
            </div>
          </dl>
          <p className="text-[13px] text-muted-foreground">An estimate. Lenders may add fees and round differently.</p>
        </div>
      </div>
    </section>
  );
}

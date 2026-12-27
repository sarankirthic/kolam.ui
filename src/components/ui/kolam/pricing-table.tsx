"use client";
import { type ReactNode, useState } from "react";
import { TbCheck, TbMinus } from "react-icons/tb";
import { Button } from "@/components/ui/kolam/button";
import { ToggleGroup } from "@/components/ui/kolam/toggle-group";
import { Roll } from "@/lib/kolam/motion";
import { cn } from "@/lib/utils";

export type PricingPlan = {
  id: string;
  name: string;
  note?: string;
  /** Price for a month when paying monthly. */
  monthly: number;
  /** Price for a month when paying for a year. Leave it out if it is the same. */
  yearly?: number;
  features: { label: ReactNode; included?: boolean }[];
  /** A short word on the plan you suggest, such as "Popular". */
  tag?: string;
  action?: string;
};

/** Plans side by side, with a switch between monthly and yearly prices. */
export function PricingTable({
  plans,
  onChoose,
  format = (n) => `₹${n.toLocaleString("en-IN")}`,
  defaultYearly = false,
  className,
}: {
  plans: PricingPlan[];
  onChoose?: (id: string, period: "monthly" | "yearly") => void;
  format?: (n: number) => string;
  defaultYearly?: boolean;
  className?: string;
}) {
  const [period, setPeriod] = useState<"monthly" | "yearly">(defaultYearly ? "yearly" : "monthly");
  const saving = Math.max(0, ...plans.map((p) => (p.yearly !== undefined && p.monthly ? 1 - p.yearly / p.monthly : 0)));
  return (
    <div className={cn("@container w-full", className)}>
      {saving > 0 && (
        <div className="mb-6 flex flex-wrap items-center justify-center gap-3">
          <ToggleGroup
            label="Billing"
            value={[period]}
            onValueChange={(v) => v[0] && setPeriod(v[0] as "monthly" | "yearly")}
            options={[
              { value: "monthly", label: "Monthly" },
              { value: "yearly", label: "Yearly" },
            ]}
          />
          <span className="text-[13px] text-success">Save up to {Math.round(saving * 100)}% yearly</span>
        </div>
      )}
      <div className="grid gap-4 @xl:auto-cols-fr @xl:grid-flow-col">
        {plans.map((p) => {
          const price = period === "yearly" ? (p.yearly ?? p.monthly) : p.monthly;
          return (
            <section key={p.id} aria-label={p.name} className={cn("flex flex-col rounded-xl bg-card p-5 shadow-raised", p.tag && "outline-2 outline-primary")}>
              <div className="flex min-h-6 items-center justify-between gap-2">
                <h3 className="font-semibold">{p.name}</h3>
                {p.tag && <span className="rounded-full bg-primary px-2.5 py-0.5 text-xs font-medium text-primary-foreground">{p.tag}</span>}
              </div>
              {p.note && <p className="mt-1 text-sm text-muted-foreground">{p.note}</p>}
              <p className="mt-4 flex items-baseline gap-1.5">
                <Roll className="text-3xl font-semibold tracking-tight">{price ? format(price) : "Free"}</Roll>
                {price > 0 && <span className="text-[13px] text-muted-foreground">a month</span>}
              </p>
              <p className="h-5 text-[13px] text-muted-foreground">{period === "yearly" && price > 0 && `${format(price * 12)} billed once a year`}</p>
              <ul className="mt-4 mb-6 grid content-start gap-2 text-sm">
                {p.features.map((f, i) => {
                  const has = f.included !== false;
                  return (
                    <li key={i} className={cn("flex items-start gap-2", !has && "text-muted-foreground")}>
                      {has ? <TbCheck aria-hidden className="mt-0.5 shrink-0 text-success" /> : <TbMinus aria-hidden className="mt-0.5 shrink-0" />}
                      <span>
                        {!has && <span className="sr-only">Not included: </span>}
                        {f.label}
                      </span>
                    </li>
                  );
                })}
              </ul>
              <Button variant={p.tag ? "primary" : "secondary"} className="mt-auto w-full" onClick={() => onChoose?.(p.id, period)}>
                {p.action ?? `Choose ${p.name}`}
              </Button>
            </section>
          );
        })}
      </div>
    </div>
  );
}

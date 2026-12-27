"use client";
import { cn } from "@/lib/utils";

export type GstLine = {
  name: string;
  /** Price of one, before tax unless `inclusive` is set. */
  price: number;
  quantity?: number;
  /** Percent, such as 5 or 18. You supply the right one for the item. */
  rate: number;
  /** HSN or SAC code. */
  code?: string;
};
const money = (paise: number) => (paise / 100).toLocaleString("en-IN", { style: "currency", currency: "INR" });

/** Works out the tax on each line in whole paise, so the parts always add up to the total. */
export function gstOf(lines: GstLine[], { interstate = false, inclusive = false } = {}) {
  const rows = lines.map((l) => {
    const full = Math.round(l.price * (l.quantity ?? 1) * 100);
    const taxable = inclusive ? Math.round(full / (1 + l.rate / 100)) : full;
    const wanted = inclusive ? full - taxable : Math.round((taxable * l.rate) / 100);
    // Central and state tax are always equal, so an odd paisa goes to the taxable value or is added.
    const tax = interstate || wanted % 2 === 0 ? wanted : wanted + 1;
    return { ...l, taxable: inclusive ? full - tax : taxable, tax };
  });
  const sum = (key: "taxable" | "tax") => rows.reduce((n, r) => n + r[key], 0);
  return { rows, taxable: sum("taxable"), tax: sum("tax"), total: sum("taxable") + sum("tax") };
}

/** The tax part of an Indian bill: CGST and SGST within a state, or IGST between states. */
export function GstBreakdown({
  lines,
  interstate = false,
  inclusive = false,
  title = "Tax summary",
  className,
}: {
  lines: GstLine[];
  /** The buyer is in another state, so IGST applies in place of CGST and SGST. */
  interstate?: boolean;
  /** Prices already include the tax. */
  inclusive?: boolean;
  title?: string;
  className?: string;
}) {
  const { rows, taxable, tax, total } = gstOf(lines, { interstate, inclusive });
  const rates = [...new Set(rows.map((r) => r.rate))].sort((a, b) => a - b);
  const line = "flex justify-between gap-4 text-muted-foreground";
  return (
    <section aria-label={title} className={cn("w-full rounded-xl bg-card text-sm shadow-raised", className)}>
      <h3 className="px-5 pt-4.5 pb-3 font-semibold">{title}</h3>
      <div className="overflow-x-auto px-5">
        <table className="w-full tabular-nums">
          <thead className="text-[13px] text-muted-foreground">
            <tr className="border-b border-border">
              <th className="py-2 text-start font-medium">Item</th>
              <th className="py-2 ps-3 text-end font-medium">Taxable</th>
              <th className="py-2 ps-3 text-end font-medium">GST</th>
              <th className="py-2 ps-3 text-end font-medium">Total</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r, i) => (
              <tr key={i} className="border-b border-border align-top">
                <td className="py-2.5">
                  {r.name}
                  {(r.quantity ?? 1) !== 1 && <span className="text-muted-foreground"> × {r.quantity}</span>}
                  {r.code && <span className="block text-xs text-muted-foreground">HSN {r.code}</span>}
                </td>
                <td className="py-2.5 ps-3 text-end">{money(r.taxable)}</td>
                <td className="py-2.5 ps-3 text-end">
                  {money(r.tax)}
                  <span className="block text-xs text-muted-foreground">{r.rate}%</span>
                </td>
                <td className="py-2.5 ps-3 text-end">{money(r.taxable + r.tax)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <dl className="grid gap-1.5 px-5 pt-3.5 pb-5 tabular-nums">
        <div className={line}>
          <dt>Taxable value</dt>
          <dd>{money(taxable)}</dd>
        </div>
        {rates.map((rate) => {
          const part = rows.filter((r) => r.rate === rate).reduce((n, r) => n + r.tax, 0);
          if (!rate) return null;
          return (interstate ? [["IGST", rate, part]] : [["CGST", rate / 2, part / 2], ["SGST", rate / 2, part / 2]]).map(([name, percent, amount]) => (
            <div key={`${name}${rate}`} className={line}>
              <dt>
                {name} {percent}%
              </dt>
              <dd>{money(amount as number)}</dd>
            </div>
          ));
        })}
        <div className="mt-1.5 flex justify-between gap-4 border-t border-border pt-3 text-base font-semibold">
          <dt>
            Total <span className="text-[13px] font-normal text-muted-foreground">with {money(tax)} tax</span>
          </dt>
          <dd>{money(total)}</dd>
        </div>
      </dl>
    </section>
  );
}

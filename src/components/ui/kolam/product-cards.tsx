"use client";
import { type ReactNode, useEffect, useMemo, useRef, useState } from "react";
import { TbChevronLeft, TbChevronRight, TbExternalLink } from "react-icons/tb";
import { cn } from "@/lib/utils";

export type Product = {
  id: string;
  name: string;
  price: number;
  /** The price before a discount. */
  listPrice?: number;
  image: ReactNode;
  merchant?: string;
  merchantLogo?: ReactNode;
  href: string;
};

/** Products an assistant found, in a row that scrolls sideways. */
export function ProductCards({
  products,
  currency = "INR",
  locale = "en-IN",
  showDiscounts = true,
  className,
}: {
  products: Product[];
  currency?: string;
  locale?: string;
  showDiscounts?: boolean;
  className?: string;
}) {
  const row = useRef<HTMLUListElement>(null);
  const [edge, setEdge] = useState({ start: true, end: true });
  const money = useMemo(
    () => new Intl.NumberFormat(locale, { style: "currency", currency, maximumFractionDigits: 0 }),
    [currency, locale],
  );
  useEffect(() => {
    const el = row.current!;
    const check = () => setEdge({ start: el.scrollLeft < 4, end: el.scrollLeft + el.clientWidth > el.scrollWidth - 4 });
    const watch = new ResizeObserver(check);
    watch.observe(el);
    el.addEventListener("scroll", check, { passive: true });
    return () => {
      watch.disconnect();
      el.removeEventListener("scroll", check);
    };
  }, [products]);
  const go = (way: number) => {
    const el = row.current!,
      card = el.firstElementChild as HTMLElement;
    el.scrollBy({ left: way * (card.offsetWidth + 12), behavior: "smooth" });
  };
  const arrow = (label: string, icon: ReactNode, way: number, off: boolean) => (
    <button
      type="button"
      aria-label={label}
      disabled={off}
      onClick={() => go(way)}
      className="grid size-9 place-items-center rounded-full bg-card shadow-raised transition-[background-color,opacity] duration-150 hover:bg-accent disabled:opacity-40"
    >
      {icon}
    </button>
  );
  return (
    <div className={cn("grid w-full min-w-0 gap-3", className)}>
      <ul
        ref={row}
        aria-label="Products"
        className="-m-1 flex snap-x snap-mandatory scroll-ps-1 gap-3 overflow-x-auto p-1 pb-2 [scrollbar-width:none]"
        style={{
          maskImage: `linear-gradient(to right, ${edge.start ? "#000" : "transparent"}, #000 3rem, #000 calc(100% - 3rem), ${edge.end ? "#000" : "transparent"})`,
        }}
      >
        {products.map((p) => {
          const off = p.listPrice && p.listPrice > p.price ? Math.round((1 - p.price / p.listPrice) * 100) : 0;
          return (
            <li key={p.id} className="flex w-60 shrink-0 snap-start flex-col rounded-3xl bg-card p-2.5 shadow-raised">
              <div className="grid aspect-square place-items-center overflow-hidden rounded-2xl bg-muted [&>*]:size-full [&>*]:object-cover">
                {p.image}
              </div>
              <div className="flex flex-1 flex-col gap-2 px-1 pt-3 pb-3 text-sm">
                <h4 className="line-clamp-2 min-h-10 leading-5">{p.name}</h4>
                <p className="flex flex-wrap items-center gap-x-2 gap-y-1 tabular-nums">
                  <b className="text-base font-semibold">{money.format(p.price)}</b>
                  {showDiscounts && off > 0 && (
                    <>
                      <span className="sr-only">Was</span>
                      <s className="text-muted-foreground">{money.format(p.listPrice!)}</s>
                      <span className="rounded-full bg-success/14 px-2 py-0.5 text-xs font-medium text-success">
                        {off}% off
                      </span>
                    </>
                  )}
                </p>
                {p.merchant && (
                  <p className="flex items-center gap-2 text-muted-foreground">
                    <span
                      aria-hidden
                      className="grid size-5 place-items-center overflow-hidden rounded-full bg-foreground text-[11px] font-semibold text-background"
                    >
                      {p.merchantLogo ?? p.merchant[0]}
                    </span>
                    {p.merchant}
                  </p>
                )}
              </div>
              <a
                href={p.href}
                aria-label={`View product: ${p.name}${p.merchant ? `, at ${p.merchant}` : ""}`}
                className="flex h-9.5 items-center justify-center gap-2 rounded-full bg-secondary text-sm font-medium text-secondary-foreground transition-colors duration-150 hover:bg-accent"
              >
                View product
                <TbExternalLink aria-hidden />
              </a>
            </li>
          );
        })}
      </ul>
      {!(edge.start && edge.end) && (
        <div className="flex justify-end gap-2">
          {arrow("Previous products", <TbChevronLeft />, -1, edge.start)}
          {arrow("More products", <TbChevronRight />, 1, edge.end)}
        </div>
      )}
    </div>
  );
}

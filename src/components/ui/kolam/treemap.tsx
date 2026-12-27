"use client";
import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";

export type TreemapItem = { id: string; label: string; value: number };
type Box = { x: number; y: number; w: number; h: number };

/** Fills a box with rectangles sized by value, keeping each one as close to a square as it can. */
export function layoutTreemap(values: number[], width: number, height: number): Box[] {
  const total = values.reduce((a, b) => a + b, 0);
  if (!total || width <= 0 || height <= 0) return values.map(() => ({ x: 0, y: 0, w: 0, h: 0 }));
  const areas = values.map((v) => (v / total) * width * height);
  const out: Box[] = [];
  let x = 0,
    y = 0,
    w = width,
    h = height,
    i = 0;
  while (i < areas.length) {
    const side = Math.min(w, h);
    const worst = (row: number[]) => {
      const sum = row.reduce((a, b) => a + b, 0);
      return Math.max(...row.map((a) => Math.max((side * side * a) / (sum * sum), (sum * sum) / (side * side * a))));
    };
    let row = [areas[i]];
    while (i + row.length < areas.length) {
      const wider = [...row, areas[i + row.length]];
      if (worst(wider) > worst(row)) break;
      row = wider;
    }
    const sum = row.reduce((a, b) => a + b, 0),
      deep = sum / side;
    let along = 0;
    for (const a of row) {
      const long = a / deep;
      out.push(w >= h ? { x, y: y + along, w: deep, h: long } : { x: x + along, y, w: long, h: deep });
      along += long;
    }
    if (w >= h) {
      x += deep;
      w -= deep;
    } else {
      y += deep;
      h -= deep;
    }
    i += row.length;
  }
  return out;
}

/** Sizes compared as areas, largest first. A stronger color also means a larger share. */
export function Treemap({
  items,
  title,
  height = 300,
  format = (n) => n.toLocaleString("en-IN"),
  onSelect,
  className,
}: {
  items: TreemapItem[];
  title: string;
  height?: number;
  format?: (n: number) => string;
  onSelect?: (item: TreemapItem) => void;
  className?: string;
}) {
  const box = useRef<HTMLUListElement>(null);
  const [width, setWidth] = useState(0);
  useEffect(() => {
    const o = new ResizeObserver(([e]) => setWidth(e.contentRect.width));
    o.observe(box.current!);
    return () => o.disconnect();
  }, []);
  const sorted = items.filter((i) => i.value > 0).sort((a, b) => b.value - a.value);
  const total = sorted.reduce((n, i) => n + i.value, 0);
  const boxes = layoutTreemap(sorted.map((i) => i.value), width, height);
  return (
    <figure className={cn("w-full text-sm", className)}>
      <figcaption className="mb-3 flex justify-between gap-4 font-semibold">
        {title}
        <span className="font-normal text-muted-foreground tabular-nums">{format(total)}</span>
      </figcaption>
      <ul ref={box} className="relative overflow-hidden rounded-lg" style={{ height }}>
        {width > 0 &&
          sorted.map((item, i) => {
            const b = boxes[i],
              share = item.value / total;
            const Tile = onSelect ? "button" : "div";
            const roomy = b.w > 64 && b.h > 44;
            return (
              <li
                key={item.id}
                className="absolute animate-fade p-px transition-[left,top,width,height] duration-280 ease-glide"
                style={{ left: b.x, top: b.y, width: b.w, height: b.h }}
              >
                <Tile
                  {...(onSelect ? { type: "button" as const, onClick: () => onSelect(item) } : {})}
                  title={`${item.label}: ${format(item.value)}, ${(share * 100).toFixed(1)}%`}
                  className={cn("flex size-full flex-col items-start overflow-hidden rounded-xs p-2.5 text-start -outline-offset-2!", onSelect && "transition-[filter] hover:brightness-95")}
                  style={{ background: `color-mix(in srgb, var(--chart-1) ${Math.round(14 + (item.value / sorted[0].value) * 32)}%, var(--card))` }}
                >
                  <span className={cn("max-w-full truncate font-medium", !roomy && "sr-only")}>{item.label}</span>
                  <span className={cn("max-w-full truncate text-[13px] tabular-nums opacity-75", !roomy && "sr-only")}>{format(item.value)}</span>
                </Tile>
              </li>
            );
          })}
      </ul>
    </figure>
  );
}

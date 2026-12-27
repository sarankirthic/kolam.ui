"use client";
import { type ReactNode, useRef } from "react";
import { cn } from "@/lib/utils";
import { useReducedMotion } from "@/lib/kolam/utils";

export type DockItem = {
  id: string;
  label: string;
  icon: ReactNode;
  href?: string;
  onClick?: () => void;
  /** Adds a dot, for an app that is open or the current page. */
  active?: boolean;
};

/** A row of icons that swell under the pointer. */
export function Dock({
  items,
  size = 44,
  grow = 1.6,
  reach = 110,
  label = "Dock",
  className,
}: {
  items: DockItem[];
  /** Icon tile size in px, at rest. */
  size?: number;
  /** How large the tile under the pointer gets. 1 turns it off. */
  grow?: number;
  /** How far from the pointer tiles still grow, in px. */
  reach?: number;
  label?: string;
  className?: string;
}) {
  const row = useRef<HTMLUListElement>(null);
  const still = useReducedMotion();
  const swell = (x: number | null) => {
    const tiles = [...row.current!.querySelectorAll<HTMLElement>("[data-tile]")];
    // Measure from where tiles sit at rest, or their own growth would push them around.
    const box = row.current!.getBoundingClientRect();
    const gap = 8;
    const start = box.left + box.width / 2 - (tiles.length * (size + gap) - gap) / 2;
    tiles.forEach((el, i) => {
      const away = x === null ? reach : Math.abs(x - (start + i * (size + gap) + size / 2));
      const near = Math.max(0, 1 - away / reach);
      el.style.setProperty("--tile", `${size * (1 + (grow - 1) * Math.sin((near * Math.PI) / 2) ** 2)}px`);
    });
  };
  return (
    <nav aria-label={label} className={cn("inline-flex max-w-full", className)}>
      <ul
        ref={row}
        onPointerMove={(e) => e.pointerType === "mouse" && !still && swell(e.clientX)}
        onPointerLeave={() => swell(null)}
        className="flex items-end gap-2 rounded-xl bg-card p-2 shadow-popup"
        style={{ height: size + 16 }}
      >
        {items.map((item) => {
          const Tag = item.href ? "a" : "button";
          return (
            <li key={item.id} className="relative">
              <Tag
                {...(item.href ? { href: item.href } : { type: "button" as const })}
                data-tile
                aria-label={item.label}
                aria-current={item.active ? "true" : undefined}
                onClick={item.onClick}
                style={{ width: `var(--tile, ${size}px)`, height: `var(--tile, ${size}px)`, fontSize: `calc(var(--tile, ${size}px) * .5)` }}
                className="group/tile relative grid place-items-center rounded-[28%] bg-secondary text-secondary-foreground transition-[width,height,font-size,background-color,translate] duration-120 ease-out hover:bg-accent active:translate-y-0.5"
              >
                {item.icon}
                <span
                  aria-hidden
                  className="pointer-events-none absolute bottom-full left-1/2 mb-2 -translate-x-1/2 rounded-md bg-foreground px-2 py-1 text-xs font-medium whitespace-nowrap text-background opacity-0 transition-opacity duration-150 group-hover/tile:opacity-100 group-focus-visible/tile:opacity-100"
                >
                  {item.label}
                </span>
              </Tag>
              {item.active && <span aria-hidden className="absolute -bottom-1.5 left-1/2 size-1 -translate-x-1/2 rounded-full bg-foreground/70" />}
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

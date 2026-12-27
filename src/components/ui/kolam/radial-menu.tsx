"use client";
import { type ReactNode, useEffect, useRef, useState } from "react";
import { TbX } from "react-icons/tb";
import { cn } from "@/lib/utils";

/** Actions in a circle around a button. Point in a direction to aim, or use the arrow keys. */
export function RadialMenu({
  items,
  label,
  icon,
  radius = 92,
  className,
}: {
  /** Three to eight, clockwise from the top. */
  items: { label: string; icon: ReactNode; onSelect: () => void }[];
  label: string;
  /** Shown on the button in the middle. */
  icon: ReactNode;
  /** Distance from the middle to each action, in px. */
  radius?: number;
  className?: string;
}) {
  const [open, setOpen] = useState(false);
  const [at, setAt] = useState<number | null>(null);
  const box = useRef<HTMLDivElement>(null);
  const middle = useRef<HTMLButtonElement>(null);
  const close = (focus = true) => {
    setOpen(false);
    setAt(null);
    if (focus) middle.current?.focus();
  };
  useEffect(() => {
    if (!open) return;
    const away = (e: PointerEvent) => {
      if (!box.current?.contains(e.target as Node)) close(false);
    };
    document.addEventListener("pointerdown", away);
    return () => document.removeEventListener("pointerdown", away);
  }, [open]);
  const focus = (i: number) => {
    const n = (i + items.length) % items.length;
    setAt(n);
    box.current?.querySelectorAll<HTMLElement>("[data-spoke]")[n]?.focus();
  };
  const size = radius * 2 + 56;
  return (
    <div
      ref={box}
      className={cn("relative grid shrink-0 place-items-center rounded-full", className)}
      style={{ width: size, height: size }}
      onPointerMove={(e) => {
        if (!open || e.pointerType !== "mouse") return;
        const r = e.currentTarget.getBoundingClientRect(),
          x = e.clientX - r.left - r.width / 2,
          y = e.clientY - r.top - r.height / 2;
        const turn = (Math.atan2(y, x) / (Math.PI * 2) + 1.25) % 1;
        setAt(Math.hypot(x, y) < 34 ? null : Math.round(turn * items.length) % items.length);
      }}
      onPointerLeave={() => setAt(null)}
      onKeyDown={(e) => {
        if (!open) return;
        if (e.key === "Escape") {
          e.stopPropagation();
          close();
        } else if (e.key === "ArrowRight" || e.key === "ArrowDown") {
          e.preventDefault();
          focus(at === null ? 0 : at + 1);
        } else if (e.key === "ArrowLeft" || e.key === "ArrowUp") {
          e.preventDefault();
          focus(at === null ? items.length - 1 : at - 1);
        }
      }}
    >
      <span aria-hidden className={cn("absolute inset-0 rounded-full bg-popover shadow-popup transition-[opacity,scale] duration-240 ease-spring", !open && "scale-75 opacity-0 duration-100")} />
      <ul inert={!open} className="absolute inset-0">
        {items.map((item, i) => {
          const turn = (i / items.length) * Math.PI * 2 - Math.PI / 2;
          return (
            <li
              key={item.label}
              className={cn("absolute top-1/2 left-1/2 transition-[translate,opacity] duration-240 ease-spring", !open && "opacity-0 duration-100")}
              style={{ translate: open ? `calc(-50% + ${Math.cos(turn) * radius}px) calc(-50% + ${Math.sin(turn) * radius}px)` : "-50% -50%" }}
            >
              <button
                type="button"
                data-spoke
                aria-label={item.label}
                onFocus={() => setAt(i)}
                onClick={() => {
                  item.onSelect();
                  close();
                }}
                className={cn("grid size-12 place-items-center rounded-full text-xl transition-[background-color,color,scale] duration-150 active:scale-94", at === i && "bg-primary text-primary-foreground")}
              >
                {item.icon}
              </button>
            </li>
          );
        })}
      </ul>
      <button
        ref={middle}
        type="button"
        aria-label={open ? `Close ${label}` : label}
        aria-expanded={open}
        onClick={() => (open ? close() : setOpen(true))}
        className="relative grid size-14 place-items-center rounded-full bg-secondary text-xl transition-[background-color,scale] duration-200 ease-spring hover:bg-accent active:scale-94"
      >
        {open ? <TbX className="animate-swap" /> : icon}
      </button>
      {/* The aimed action's name, since the icons have no visible text. */}
      {open && at !== null && (
        <span aria-hidden className="pointer-events-none absolute top-full mt-1 animate-fade rounded-md bg-foreground px-2.5 py-1 text-xs font-medium whitespace-nowrap text-background">
          {items[at].label}
        </span>
      )}
    </div>
  );
}

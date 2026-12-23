"use client";
import { useRef, useState } from "react";
import { type MenuItem, MenuRoot } from "@/components/ui/kolam/dropdown-menu";
import { Glide } from "@/lib/kolam/motion";
import { cn } from "@/lib/utils";

export function Menubar({
  menus,
  label = "Application menu",
  className,
}: {
  menus: { label: string; items: MenuItem[] }[];
  label?: string;
  className?: string;
}) {
  const [open, setOpen] = useState<number | null>(null);
  const bar = useRef<HTMLDivElement>(null);
  const [stop, setStop] = useState(0);
  return (
    <div
      ref={bar}
      role="menubar"
      aria-label={label}
      className={cn("relative isolate inline-flex gap-0.5 rounded-lg bg-card shadow-raised p-1", className)}
      onKeyDown={(e) => {
        const d = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
        if (!d || e.defaultPrevented) return;
        e.preventDefault();
        const next = ((open ?? stop) + d + menus.length) % menus.length;
        setStop(next);
        if (open !== null) setOpen(next);
        else bar.current?.querySelectorAll("button")[next]?.focus();
      }}
    >
      <Glide to='[aria-expanded="true"]' className="rounded-md bg-accent" />
      {menus.map((m, i) => (
        <MenuRoot
          key={m.label}
          items={m.items}
          open={open === i}
          onOpenChange={(v) => {
            setStop(i);
            setOpen((o) => (v ? i : o === i ? null : o));
          }}
          reference={(p, isOpen) => (
            <button
              {...p}
              type="button"
              role="menuitem"
              tabIndex={stop === i ? 0 : -1}
              onPointerEnter={() => {
                if (open !== null && open !== i) setOpen(i);
              }}
              className={cn(
                "h-7.5 rounded-md px-2.5 text-sm font-medium transition-colors",
                !isOpen && "text-muted-foreground hover:text-foreground",
              )}
            >
              {m.label}
            </button>
          )}
        />
      ))}
    </div>
  );
}

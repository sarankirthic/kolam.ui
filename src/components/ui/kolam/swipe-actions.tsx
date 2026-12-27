"use client";
import { type ReactNode, useRef, useState } from "react";
import { TbDots } from "react-icons/tb";
import { glide, play } from "@/lib/kolam/motion";
import { cn } from "@/lib/utils";
import { clamp } from "@/lib/kolam/utils";

const WIDE = 72;

/** A row that slides aside to show its actions. A small button does the same without swiping. */
export function SwipeActions({
  children,
  actions,
  label,
  className,
}: {
  children: ReactNode;
  /** One to three, from the inside out. */
  actions: { label: string; icon: ReactNode; onSelect: () => void; tone?: "neutral" | "primary" | "destructive" }[];
  /** Names the row for screen readers, such as the message's sender. */
  label: string;
  className?: string;
}) {
  const [x, setX] = useState(0);
  const row = useRef<HTMLDivElement>(null);
  const start = useRef<{ at: number; from: number } | null>(null);
  const full = actions.length * WIDE;
  const slide = (to: number) => {
    play(row.current, [{ translate: `${x}px 0` }, { translate: `${to}px 0` }], { easing: glide });
    setX(to);
  };
  const release = () => {
    if (!start.current) return;
    // A short pull in either direction is enough to open or close it.
    const pulled = x - start.current.from;
    start.current = null;
    slide(pulled < -24 ? -full : pulled > 24 ? 0 : x < -full / 2 ? -full : 0);
  };
  return (
    <div
      dir="ltr"
      role="group"
      aria-label={label}
      onKeyDown={(e) => {
        if (e.key !== "Escape" || !x) return;
        e.stopPropagation();
        slide(0);
      }}
      onBlur={(e) => {
        if (x && !start.current && !e.currentTarget.contains(e.relatedTarget)) slide(0);
      }}
      className={cn("relative isolate w-full overflow-hidden text-sm", className)}
    >
      {/* Hidden once closed, or their color would show at the rounded edges of the row. */}
      <div inert={!x} className={cn("absolute inset-y-0 right-0 -z-1 flex transition-[visibility]", x ? "visible duration-0" : "invisible delay-240 duration-0")}>
        {actions.map((a) => (
          <button
            key={a.label}
            type="button"
            onClick={() => {
              slide(0);
              a.onSelect();
            }}
            className={cn(
              "grid content-center justify-items-center gap-1 text-xs font-medium -outline-offset-4! transition-[filter] hover:brightness-95",
              { neutral: "bg-secondary text-secondary-foreground", primary: "bg-primary text-primary-foreground", destructive: "bg-destructive text-destructive-foreground" }[a.tone ?? "neutral"],
            )}
            style={{ width: WIDE }}
          >
            <span aria-hidden className="text-lg">
              {a.icon}
            </span>
            {a.label}
          </button>
        ))}
      </div>
      <div
        ref={row}
        onPointerDown={(e) => {
          // Buttons and links inside the row keep working as normal.
          if (e.button || (e.target as Element).closest("button, a, input")) return;
          start.current = { at: e.clientX, from: x };
          e.currentTarget.setPointerCapture(e.pointerId);
        }}
        onPointerMove={(e) => start.current && setX(clamp(start.current.from + e.clientX - start.current.at, -full - 16, 0))}
        onPointerUp={release}
        onPointerCancel={release}
        style={{ translate: `${x}px 0` }}
        className="flex touch-pan-y items-center gap-2 bg-card pe-2 select-none"
      >
        <div className="min-w-0 flex-1">{children}</div>
        <button
          type="button"
          aria-label={`Actions for ${label}`}
          aria-expanded={!!x}
          onClick={() => slide(x ? 0 : -full)}
          className="grid size-8 shrink-0 place-items-center rounded-sm text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
        >
          <TbDots />
        </button>
      </div>
    </div>
  );
}

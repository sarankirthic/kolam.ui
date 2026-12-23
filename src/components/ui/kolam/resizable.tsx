"use client";
import { type ReactNode, useRef, useState } from "react";
import { cn } from "@/lib/utils";
import { clamp } from "@/lib/kolam/utils";

/** Drag the divider, or focus it and use the arrow keys. */
export function Resizable({
  first,
  second,
  vertical,
  defaultSize = 50,
  min = 20,
  max = 80,
  label = "Resize panels",
  className,
}: {
  first: ReactNode;
  second: ReactNode;
  vertical?: boolean;
  defaultSize?: number;
  min?: number;
  max?: number;
  label?: string;
  className?: string;
}) {
  const box = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState(defaultSize);
  const [held, setHeld] = useState(false);
  return (
    <div
      ref={box}
      className={cn("flex w-full overflow-hidden rounded-lg bg-card shadow-raised", vertical && "flex-col", className)}
    >
      <div
        className={cn("min-h-0 min-w-0 overflow-auto", !held && "transition-[flex-basis] duration-240 ease-spring")}
        style={{ flexBasis: `${size}%`, flexShrink: 0 }}
      >
        {first}
      </div>
      <div
        role="separator"
        tabIndex={0}
        aria-label={label}
        aria-orientation={vertical ? "horizontal" : "vertical"}
        aria-valuenow={Math.round(size)}
        aria-valuemin={min}
        aria-valuemax={max}
        onPointerDown={(e) => {
          e.preventDefault();
          e.currentTarget.setPointerCapture(e.pointerId);
          setHeld(true);
        }}
        onPointerUp={() => setHeld(false)}
        onPointerCancel={() => setHeld(false)}
        onPointerMove={(e) => {
          if (!e.currentTarget.hasPointerCapture(e.pointerId)) return;
          const r = box.current!.getBoundingClientRect();
          setSize(
            clamp(vertical ? ((e.clientY - r.top) / r.height) * 100 : ((e.clientX - r.left) / r.width) * 100, min, max),
          );
        }}
        onDoubleClick={() => setSize(defaultSize)}
        onKeyDown={(e) => {
          const d = { ArrowLeft: -4, ArrowUp: -4, ArrowRight: 4, ArrowDown: 4 }[e.key];
          if (d) {
            e.preventDefault();
            setSize(clamp(size + d, min, max));
          }
        }}
        className={cn(
          "group relative grid shrink-0 touch-none place-items-center bg-border transition-colors hover:bg-ring",
          vertical
            ? "h-px cursor-row-resize before:absolute before:inset-x-0 before:-inset-y-1.5"
            : "w-px cursor-col-resize before:absolute before:-inset-x-1.5 before:inset-y-0",
        )}
      >
        <span
          className={cn(
            "z-1 rounded-full bg-input transition-[scale,background-color] duration-200 ease-spring group-hover:bg-ring",
            vertical ? "h-1 w-8 group-hover:scale-x-140" : "h-8 w-1 group-hover:scale-y-140",
            held && (vertical ? "scale-x-170 bg-ring" : "scale-y-170 bg-ring"),
          )}
        />
      </div>
      <div className="min-h-0 min-w-0 flex-1 overflow-auto">{second}</div>
    </div>
  );
}

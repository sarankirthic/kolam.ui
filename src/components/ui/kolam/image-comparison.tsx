"use client";
import { type ReactNode, useState } from "react";
import { TbArrowsHorizontal } from "react-icons/tb";
import { cn } from "@/lib/utils";

/** Two pictures on top of each other. Drag the line, or use the arrow keys, to compare them. */
export function ImageComparison({
  before,
  after,
  beforeLabel = "Before",
  afterLabel = "After",
  defaultPosition = 50,
  className,
}: {
  /** An image address, or anything that fills the box. */
  before: ReactNode;
  after: ReactNode;
  beforeLabel?: string;
  afterLabel?: string;
  /** Where the line starts, from 0 to 100. */
  defaultPosition?: number;
  /** Sets the shape, such as aspect-video. */
  className?: string;
}) {
  const [at, setAt] = useState(defaultPosition);
  const picture = (p: ReactNode, alt: string) =>
    typeof p === "string" ? <img src={p} alt={alt} draggable={false} className="size-full object-cover" /> : p;
  const tag =
    "pointer-events-none absolute top-3 rounded-full bg-black/60 px-2.5 py-1 text-xs font-medium text-white transition-opacity duration-200";
  return (
    <div dir="ltr" className={cn("relative aspect-4/3 w-full overflow-hidden rounded-xl select-none", className)}>
      <div className="absolute inset-0">{picture(after, afterLabel)}</div>
      <div className="absolute inset-0" style={{ clipPath: `inset(0 ${100 - at}% 0 0)` }}>
        {picture(before, beforeLabel)}
      </div>
      <span className={cn(tag, "left-3", at < 18 && "opacity-0")}>{beforeLabel}</span>
      <span className={cn(tag, "right-3", at > 82 && "opacity-0")}>{afterLabel}</span>
      {/* A real slider on top gives dragging, touch and keyboard. Its thumb is 1px wide so it lines up with the pointer. */}
      <input
        type="range"
        min={0}
        max={100}
        step={0.1}
        value={at}
        aria-label={`Compare ${beforeLabel} and ${afterLabel}`}
        aria-valuetext={`${Math.round(at)}% ${beforeLabel}`}
        onChange={(e) => setAt(Number(e.target.value))}
        onKeyDown={(e) => {
          const by = { ArrowLeft: -2, ArrowDown: -2, ArrowRight: 2, ArrowUp: 2 }[e.key];
          if (!by) return;
          e.preventDefault();
          setAt(Math.min(100, Math.max(0, at + by)));
        }}
        className="peer absolute inset-0 m-0 size-full cursor-ew-resize touch-pan-y appearance-none bg-transparent opacity-0 [&::-moz-range-thumb]:h-full [&::-moz-range-thumb]:w-px [&::-moz-range-thumb]:border-0 [&::-webkit-slider-thumb]:h-full [&::-webkit-slider-thumb]:w-px [&::-webkit-slider-thumb]:appearance-none"
      />
      <span
        aria-hidden
        className="pointer-events-none absolute inset-y-0 w-0.5 -translate-x-1/2 bg-white shadow-[0_0_0_1px_rgb(0_0_0/.15)] [--ringed:0] peer-focus-visible:[--ringed:1]"
        style={{ left: `${at}%` }}
      >
        <span className="absolute top-1/2 left-1/2 grid size-9 -translate-1/2 place-items-center rounded-full bg-white text-[#1a1a1a] shadow-[0_2px_8px_rgb(0_0_0/.3),0_0_0_calc(var(--ringed)*4px)_rgb(255_255_255/.55)] transition-shadow duration-200">
          <TbArrowsHorizontal />
        </span>
      </span>
    </div>
  );
}

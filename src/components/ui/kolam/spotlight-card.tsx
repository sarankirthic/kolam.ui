"use client";
import { type ComponentProps } from "react";
import { trackLight } from "@/lib/kolam/motion";
import { cn } from "@/lib/utils";

/** A card whose edge and surface light up around the pointer. */
export function SpotlightCard({
  color = "var(--chart-1)",
  size = 260,
  className,
  children,
  style,
  ...props
}: ComponentProps<"div"> & {
  /** Any CSS color. */
  color?: string;
  /** Radius of the light in px. */
  size?: number;
}) {
  const at = `${size}px circle at var(--mx, 50%) var(--my, 50%)`;
  return (
    <div
      onPointerMove={trackLight}
      className={cn("group/spot relative isolate overflow-hidden rounded-xl p-px shadow-raised", className)}
      style={{ background: "var(--edge)", ...style }}
      {...props}
    >
      <span
        aria-hidden
        className="absolute inset-0 -z-1 opacity-0 transition-opacity duration-300 group-hover/spot:opacity-100"
        style={{ background: `radial-gradient(${at}, ${color}, transparent 70%)` }}
      />
      <div className="relative h-full overflow-hidden rounded-[calc(var(--radius-xl)-1px)] bg-card p-5">
        <span
          aria-hidden
          className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300 group-hover/spot:opacity-10"
          style={{ background: `radial-gradient(${at}, ${color}, transparent 75%)` }}
        />
        <div className="relative">{children}</div>
      </div>
    </div>
  );
}

"use client";
import { type CSSProperties, useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";

const STYLES = {
  marigold: { leaf: "#3f8f46", vein: "#2f6f37", flowers: ["#f59a1b", "#f2c230"] },
  jasmine: { leaf: "#4f8a4c", vein: "#3b6b3a", flowers: ["#f7f3e6", "#e9dfc3"] },
  rose: { leaf: "#3d7f4a", vein: "#2c5f37", flowers: ["#d8345f", "#f07f9b"] },
};

/** A garland of flowers and mango leaves for the top of a page or card, like the ones hung over a doorway. */
export function Toran({
  flowers = "marigold",
  spacing = 44,
  sway = true,
  className,
}: {
  flowers?: keyof typeof STYLES;
  /** Distance between leaves in px. */
  spacing?: number;
  /** Lets the leaves move, as if in a light wind. */
  sway?: boolean;
  className?: string;
}) {
  const box = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(0);
  useEffect(() => {
    const o = new ResizeObserver(([e]) => setWidth(e.contentRect.width));
    o.observe(box.current!);
    return () => o.disconnect();
  }, []);
  const look = STYLES[flowers];
  const loops = Math.max(1, Math.round(width / 260));
  const count = Math.max(2, Math.round(width / spacing));
  /** The string hangs in shallow loops between its hooks. */
  const drop = (x: number) => 9 + Math.sin((((x / width) * loops) % 1) * Math.PI) * 16;
  const flower = (x: number, y: number, r: number, color: string) => (
    <g transform={`translate(${x} ${y})`}>
      {Array.from({ length: 9 }, (_, i) => (
        <circle key={i} cx={r * 0.62} r={r * 0.42} fill={color} transform={`rotate(${i * 40})`} />
      ))}
      <circle r={r * 0.62} fill={color} />
      <circle r={r * 0.36} fill="rgb(0 0 0 / .13)" />
    </g>
  );
  return (
    <div ref={box} aria-hidden className={cn("pointer-events-none h-24 w-full overflow-hidden", className)}>
      {width > 0 && (
        <svg width={width} height="96" viewBox={`0 0 ${width} 96`} className="block">
          <path
            d={Array.from({ length: 61 }, (_, i) => `${i ? "L" : "M"}${((i / 60) * width).toFixed(1)} ${drop((i / 60) * width * 0.9999).toFixed(1)}`).join("")}
            fill="none"
            stroke={look.vein}
            strokeWidth="1.5"
          />
          {Array.from({ length: count }, (_, i) => {
            const x = ((i + 0.5) / count) * width,
              y = drop(x);
            return (
              <g key={i} transform={`translate(${x} ${y})`}>
                <g
                  className={cn(sway && "animate-[tile-drift_3.2s_ease-in-out_infinite_alternate]")}
                  // Leaves start at different points in the sway, so they never move as one.
                  style={{ "--tilt": `${i % 2 ? 4 : -4}deg`, "--dx": "0px", "--dy": "0px", animationDelay: `${(i * 0.37) % 3.2 - 3.2}s`, transformOrigin: "0 0" } as CSSProperties}
                >
                  {i % 2 ? (
                    [0, 1, 2].map((n) => <g key={n}>{flower(0, 14 + n * 13, 7.5 - n * 0.8, look.flowers[(n + 1) % 2])}</g>)
                  ) : (
                    <>
                      <path d="M0 2C13 14 12 36 0 56C-12 36-13 14 0 2Z" fill={look.leaf} />
                      <path d="M0 5V50" stroke={look.vein} strokeWidth="1.2" />
                    </>
                  )}
                </g>
                {flower(0, 0, 9, look.flowers[i % 2])}
              </g>
            );
          })}
        </svg>
      )}
    </div>
  );
}

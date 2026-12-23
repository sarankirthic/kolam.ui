"use client";
import { useEffect, useRef, useState } from "react";
import { clamp, useReducedMotion } from "@/lib/kolam/utils";

/* Each icon is three strokes of two points, so any icon can turn into any other. */
const MORPH = {
  menu: [4, 7, 20, 7, 4, 12, 20, 12, 4, 17, 20, 17],
  close: [6, 6, 18, 18, 12, 12, 12, 12, 6, 18, 18, 6],
  plus: [12, 5, 12, 19, 12, 12, 12, 12, 5, 12, 19, 12],
  minus: [5, 12, 19, 12, 12, 12, 12, 12, 5, 12, 19, 12],
  check: [5, 12.5, 10, 17.5, 10, 17.5, 10, 17.5, 10, 17.5, 19, 7.5],
  "arrow-right": [13, 6, 19, 12, 5, 12, 19, 12, 13, 18, 19, 12],
  "arrow-left": [11, 6, 5, 12, 19, 12, 5, 12, 11, 18, 5, 12],
  "chevron-down": [6, 9, 12, 15, 12, 15, 12, 15, 12, 15, 18, 9],
  "chevron-up": [6, 15, 12, 9, 12, 9, 12, 9, 12, 9, 18, 15],
  play: [8, 5.5, 18.5, 12, 8, 5.5, 8, 18.5, 8, 18.5, 18.5, 12],
  pause: [8.5, 6, 8.5, 18, 8.5, 6, 8.5, 18, 15.5, 6, 15.5, 18],
  download: [7, 11, 12, 16, 12, 4, 12, 16, 17, 11, 12, 16],
};
const line = (p: number[], i: number) => `M${p[i]} ${p[i + 1]}L${p[i + 2]} ${p[i + 3]}`;
export type MorphIconName = keyof typeof MORPH;
export const MORPH_ICONS = Object.keys(MORPH) as MorphIconName[];
export function MorphingIcon({
  name,
  size = 24,
  duration = 200,
  strokeWidth = 2,
  className,
}: {
  name: MorphIconName;
  size?: number;
  duration?: number;
  strokeWidth?: number;
  className?: string;
}) {
  const svg = useRef<SVGSVGElement>(null);
  const [first] = useState<number[]>(MORPH[name]);
  const now = useRef(first);
  const reduced = useReducedMotion();
  useEffect(() => {
    const from = now.current,
      to = MORPH[name];
    if (from.every((n, i) => n === to[i])) return;
    // Written straight to the paths, so React does no work while the shape moves.
    const draw = (p: number[]) => {
      now.current = p;
      [...svg.current!.children].forEach((el, i) => el.setAttribute("d", line(p, i * 4)));
    };
    if (reduced) {
      draw(to);
      return;
    }
    const start = performance.now();
    let f = 0;
    const tick = (t: number) => {
      const k = clamp((t - start) / duration, 0, 1),
        ease = 1 - (1 - k) ** 3;
      draw(from.map((n, i) => n + (to[i] - n) * ease));
      if (k < 1) f = requestAnimationFrame(tick);
    };
    f = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(f);
  }, [name, duration, reduced]);
  return (
    <svg
      ref={svg}
      aria-hidden
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
    >
      {[0, 4, 8].map((i) => (
        <path key={i} d={line(first, i)} />
      ))}
    </svg>
  );
}

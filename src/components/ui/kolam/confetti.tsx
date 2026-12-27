"use client";
import { type Ref, useEffect, useImperativeHandle, useRef } from "react";
import { cn } from "@/lib/utils";
import { motionOff } from "@/lib/kolam/motion";

export type ConfettiHandle = {
  /** Throws a handful. The place is from 0 to 1 across and down, and is the middle by default. */
  fire: (at?: { x?: number; y?: number }) => void;
};
type Piece = { x: number; y: number; vx: number; vy: number; turn: number; spin: number; size: number; color: string; life: number };

/** Paper pieces thrown from a point. Covers its nearest positioned parent, or the window with `fullscreen`. */
export function Confetti({
  ref,
  colors = ["#257de0", "#f47230", "#00b894", "#f2a600", "#ee7fac", "#6a4ce2"],
  count = 90,
  fullscreen,
  className,
}: {
  ref?: Ref<ConfettiHandle>;
  colors?: string[];
  /** Pieces in each throw. */
  count?: number;
  fullscreen?: boolean;
  className?: string;
}) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const pieces = useRef<Piece[]>([]);
  const frame = useRef(0);
  useEffect(() => () => cancelAnimationFrame(frame.current), []);
  useImperativeHandle(ref, () => ({
    fire({ x = 0.5, y = 0.5 } = {}) {
      const c = canvas.current;
      if (!c || motionOff()) return;
      const w = c.clientWidth,
        h = c.clientHeight,
        d = Math.min(window.devicePixelRatio || 1, 2),
        g = c.getContext("2d")!;
      if (c.width !== Math.round(w * d) || c.height !== Math.round(h * d)) {
        c.width = Math.round(w * d);
        c.height = Math.round(h * d);
      }
      for (let i = 0; i < count; i++) {
        const turn = -Math.PI / 2 + (Math.random() - 0.5) * 2.4,
          v = 180 + Math.random() * 420;
        pieces.current.push({
          x: x * w,
          y: y * h,
          vx: Math.cos(turn) * v,
          vy: Math.sin(turn) * v,
          turn: Math.random() * 6.3,
          spin: (Math.random() - 0.5) * 14,
          size: 5 + Math.random() * 5,
          color: colors[i % colors.length],
          life: 1.6 + Math.random() * 1.2,
        });
      }
      cancelAnimationFrame(frame.current);
      let last = performance.now();
      const step = (now: number) => {
        const s = Math.min(0.04, (now - last) / 1000);
        last = now;
        g.setTransform(d, 0, 0, d, 0, 0);
        g.clearRect(0, 0, w, h);
        pieces.current = pieces.current.filter((p) => (p.life -= s) > 0 && p.y < h + 20);
        for (const p of pieces.current) {
          p.vx *= 1 - 1.6 * s;
          p.vy = p.vy * (1 - 1.6 * s) + 620 * s;
          p.x += p.vx * s;
          p.y += p.vy * s;
          p.turn += p.spin * s;
          g.save();
          g.translate(p.x, p.y);
          g.rotate(p.turn);
          // Squashing it as it turns makes flat paper look like it tumbles.
          g.scale(1, Math.cos(p.turn * 1.7));
          g.globalAlpha = Math.min(1, p.life * 2.5);
          g.fillStyle = p.color;
          g.fillRect(-p.size / 2, -p.size / 3, p.size, p.size / 1.5);
          g.restore();
        }
        if (pieces.current.length) frame.current = requestAnimationFrame(step);
        else g.clearRect(0, 0, w, h);
      };
      frame.current = requestAnimationFrame(step);
    },
  }));
  return <canvas ref={canvas} aria-hidden className={cn("pointer-events-none inset-0 size-full", fullscreen ? "fixed z-80" : "absolute", className)} />;
}

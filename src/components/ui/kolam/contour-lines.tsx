"use client";
import { useEffect, useRef } from "react";
import { cn } from "@/lib/utils";
import { useReducedMotion } from "@/lib/kolam/utils";

/** Height lines from a map of hills that slowly change shape. Takes its color from the text color. */
export function ContourLines({
  levels = 11,
  scale = 1,
  speed = 1,
  seed = 1,
  paused,
  className,
}: {
  /** How many height lines there are. */
  levels?: number;
  /** Larger numbers make wider hills. */
  scale?: number;
  speed?: number;
  /** Each number gives different hills. */
  seed?: number;
  paused?: boolean;
  className?: string;
}) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const still = useReducedMotion() || !!paused;
  const pace = useRef(speed);
  pace.current = speed;
  const time = useRef(0);
  useEffect(() => {
    const c = canvas.current!,
      g = c.getContext("2d")!;
    const cell = 9;
    let w = 0,
      h = 0,
      frame = 0,
      last = 0,
      visible = true;
    const turn = seed * 12.9898;
    /** A few crossing waves, bent by one another, look enough like land. Runs from about -1 to 1. */
    const height = (px: number, py: number) => {
      const x = px / (150 * scale) + turn,
        y = py / (150 * scale) - turn * 0.6,
        t = time.current;
      const bx = x + 0.7 * Math.sin(y * 0.9 + t * 0.21),
        by = y + 0.7 * Math.sin(x * 0.8 - t * 0.17);
      return (Math.sin(bx * 1.3 + t * 0.13) + Math.sin(by * 1.5 - t * 0.11) + 0.6 * Math.sin((bx + by) * 0.9 + 1.7) + 0.35 * Math.sin(bx * 2.6 - by * 2.1)) / 2.95;
    };
    const draw = () => {
      const cols = Math.ceil(w / cell) + 1,
        rows = Math.ceil(h / cell) + 1;
      const field = new Float32Array(cols * rows);
      for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) field[y * cols + x] = height(x * cell, y * cell);
      g.clearRect(0, 0, w, h);
      g.strokeStyle = getComputedStyle(c).color;
      for (let n = 0; n < levels; n++) {
        const level = -0.85 + (1.7 * (n + 0.5)) / levels;
        g.lineWidth = n % 4 === 0 ? 1.5 : 0.8;
        g.beginPath();
        for (let y = 0; y < rows - 1; y++)
          for (let x = 0; x < cols - 1; x++) {
            // Where the level crosses each side of this square, clockwise from the top.
            const a = field[y * cols + x] - level,
              b = field[y * cols + x + 1] - level,
              d = field[(y + 1) * cols + x + 1] - level,
              e = field[(y + 1) * cols + x] - level;
            const cross: number[] = [];
            if (a > 0 !== b > 0) cross.push(x + a / (a - b), y);
            if (b > 0 !== d > 0) cross.push(x + 1, y + b / (b - d));
            if (e > 0 !== d > 0) cross.push(x + e / (e - d), y + 1);
            if (a > 0 !== e > 0) cross.push(x, y + a / (a - e));
            for (let i = 0; i + 3 < cross.length; i += 4) {
              g.moveTo(cross[i] * cell, cross[i + 1] * cell);
              g.lineTo(cross[i + 2] * cell, cross[i + 3] * cell);
            }
          }
        g.stroke();
      }
    };
    const loop = (now: number) => {
      frame = requestAnimationFrame(loop);
      // Land moves slowly, so 30 frames a second is plenty.
      if (now - last < 32) return;
      time.current += Math.min(0.1, (now - last) / 1000) * pace.current;
      last = now;
      draw();
    };
    const start = () => {
      cancelAnimationFrame(frame);
      if (!w || !h) return;
      draw();
      last = performance.now();
      if (visible && !still) frame = requestAnimationFrame(loop);
    };
    const size = new ResizeObserver(() => {
      const d = Math.min(window.devicePixelRatio || 1, 2);
      w = c.clientWidth;
      h = c.clientHeight;
      c.width = Math.round(w * d);
      c.height = Math.round(h * d);
      g.setTransform(d, 0, 0, d, 0, 0);
      start();
    });
    size.observe(c);
    const seen = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      start();
    });
    seen.observe(c);
    // Themes are switched with a class or attribute on the page's root.
    const theme = new MutationObserver(start);
    theme.observe(document.documentElement, { attributes: true });
    return () => {
      cancelAnimationFrame(frame);
      size.disconnect();
      seen.disconnect();
      theme.disconnect();
    };
  }, [levels, scale, seed, still]);
  return <canvas ref={canvas} aria-hidden className={cn("block h-64 w-full bg-muted text-muted-foreground/60", className)} />;
}

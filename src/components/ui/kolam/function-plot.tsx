"use client";
import { useEffect, useRef } from "react";
import { cn } from "@/lib/utils";

export type Curve = {
  id: string;
  label: string;
  /** Any CSS color, including var(--chart-1). */
  color: string;
  /** x, y, x, y and so on, with x rising. A y of NaN leaves a gap. */
  points: Float32Array;
};
export type PlotOptions = {
  curves: Curve[];
  from: number;
  to: number;
  min: number;
  max: number;
  /** Where the glowing dots are, on the x axis. */
  at: number;
  grid: string;
  axis: string;
  /** How visible the part after the dots is, from 0 to 1. */
  ahead?: number;
  /** Makes lines and dots thicker, for a large picture. */
  scale?: number;
};

/** The first point whose x is past the given one. */
function after(points: Float32Array, x: number) {
  let low = 0,
    high = points.length >> 1;
  while (low < high) {
    const middle = (low + high) >> 1;
    if (points[middle * 2] > x) high = middle;
    else low = middle + 1;
  }
  return low;
}
/** A round step that gives about `count` lines. */
function roundStep(span: number, count: number) {
  const rough = span / count,
    power = 10 ** Math.floor(Math.log10(rough));
  return [1, 2, 5, 10].map((n) => n * power).find((n) => n >= rough)!;
}

/** Draws the plot on any canvas. Colors must be real ones here, because a canvas can't read var(). */
export function drawPlot(
  ctx: CanvasRenderingContext2D,
  box: { x: number; y: number; width: number; height: number },
  { curves, from, to, min, max, at, grid, axis, ahead = 0.18, scale = 1 }: PlotOptions,
) {
  if (!(to > from) || !(max > min) || !(box.width > 0) || !(box.height > 0)) return;
  const px = (x: number) => box.x + ((x - from) / (to - from)) * box.width;
  const py = (y: number) => box.y + box.height - ((y - min) / (max - min)) * box.height;
  const line = (x1: number, y1: number, x2: number, y2: number, color: string) => {
    ctx.strokeStyle = color;
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.stroke();
  };
  const right = box.x + box.width,
    bottom = box.y + box.height;
  ctx.save();
  ctx.beginPath();
  ctx.rect(box.x, box.y, box.width, box.height);
  ctx.clip();

  ctx.lineWidth = scale;
  const across = roundStep(to - from, 8),
    up = roundStep(max - min, 8);
  for (let n = Math.ceil(from / across); n * across <= to; n++) line(px(n * across), box.y, px(n * across), bottom, grid);
  for (let n = Math.ceil(min / up); n * up <= max; n++) line(box.x, py(n * up), right, py(n * up), n ? grid : axis);

  ctx.lineWidth = 2.5 * scale;
  ctx.lineCap = ctx.lineJoin = "round";
  const now = Math.min(right, Math.max(box.x, px(at)));
  for (const { points, color } of curves) {
    const path = new Path2D();
    const last = Math.min(points.length >> 1, after(points, to) + 1);
    let pen = false;
    for (let i = Math.max(0, after(points, from) - 1); i < last; i++) {
      const y = points[i * 2 + 1];
      if (!Number.isFinite(y)) {
        pen = false;
        continue;
      }
      if (pen) path.lineTo(px(points[i * 2]), py(y));
      else path.moveTo(px(points[i * 2]), py(y));
      pen = true;
    }
    ctx.strokeStyle = color;
    for (const [x, width, alpha] of [
      [box.x, now - box.x, 1],
      [now, right - now, ahead],
    ]) {
      if (width <= 0 || alpha <= 0) continue;
      ctx.save();
      ctx.beginPath();
      ctx.rect(x, box.y, width, box.height);
      ctx.clip();
      ctx.globalAlpha = alpha;
      ctx.stroke(path);
      ctx.restore();
    }
  }
  ctx.restore();

  // The dots go on top and may reach past the edge, so none is cut in half.
  if (at < from || at > to) return;
  ctx.save();
  for (const { points, color } of curves) {
    const next = after(points, at),
      a = (next - 1) * 2;
    if (a < 0) continue;
    const b = Math.min(a + 2, points.length - 2),
      gap = points[b] - points[a];
    // Past the end of the line there is nothing to mark.
    if (!gap && at > points[a]) continue;
    const y = gap ? points[a + 1] + ((points[b + 1] - points[a + 1]) * (at - points[a])) / gap : points[a + 1];
    if (!Number.isFinite(y) || y < min || y > max) continue;
    ctx.fillStyle = color;
    for (const [radius, alpha] of [
      [11, 0.16],
      [7.5, 0.28],
      [4.5, 1],
    ]) {
      ctx.globalAlpha = alpha;
      ctx.beginPath();
      ctx.arc(now, py(y), radius * scale, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.restore();
}

/** Colored curves drawn up to a moving point, with a glowing dot on each. It only moves when `at` does. */
export function FunctionPlot({
  curves,
  from,
  to,
  min,
  max,
  at,
  ahead,
  label,
  className,
}: {
  curves: Curve[];
  /** The left and right edges, on the x axis. */
  from: number;
  to: number;
  /** The bottom and top edges, on the y axis. */
  min: number;
  max: number;
  /** Where the dots are. Give a function, such as a player's clock, to follow it without rendering again. */
  at: number | (() => number);
  /** How visible the part after the dots is, from 0 to 1. */
  ahead?: number;
  label: string;
  /** Set the height here. */
  className?: string;
}) {
  const canvas = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const el = canvas.current;
    const ctx = el?.getContext("2d");
    if (!el || !ctx) return;
    let frame = 0,
      last = NaN,
      colors: { curves: Curve[]; grid: string; axis: string } | null = null;
    /** Turns var(--chart-1) into the color it stands for in this theme. */
    const real = (color: string) => {
      el.style.color = "";
      el.style.color = color;
      const found = getComputedStyle(el).color;
      el.style.color = "";
      return found;
    };
    const draw = () => {
      const now = typeof at === "function" ? at() : at;
      if (now === last && colors) return;
      last = now;
      colors ??= {
        curves: curves.map((c) => ({ ...c, color: real(c.color) })),
        grid: real("var(--border)"),
        axis: real("var(--input)"),
      };
      const { clientWidth: width, clientHeight: height } = el;
      const sharp = window.devicePixelRatio || 1;
      const [w, h] = [Math.round(width * sharp), Math.round(height * sharp)];
      if (el.width !== w) el.width = w;
      if (el.height !== h) el.height = h;
      ctx.setTransform(sharp, 0, 0, sharp, 0, 0);
      ctx.clearRect(0, 0, width, height);
      // Room at the sides for a dot's glow.
      drawPlot(ctx, { x: 12, y: 1, width: width - 24, height: height - 2 }, { ...colors, from, to, min, max, at: now, ahead });
    };
    const again = () => {
      colors = null;
      draw();
    };
    const size = new ResizeObserver(again);
    size.observe(el);
    const theme = new MutationObserver(again);
    theme.observe(document.documentElement, { attributes: true, attributeFilter: ["class", "style"] });
    again();
    if (typeof at === "function") {
      const tick = () => {
        draw();
        frame = requestAnimationFrame(tick);
      };
      frame = requestAnimationFrame(tick);
    }
    return () => {
      cancelAnimationFrame(frame);
      size.disconnect();
      theme.disconnect();
    };
  }, [curves, from, to, min, max, at, ahead]);
  const names = [...new Set(curves.map((c) => c.label))].join(", ");
  return (
    <canvas
      ref={canvas}
      role="img"
      aria-label={names ? `${label}. Curves: ${names}.` : label}
      className={cn("block h-72 w-full", className)}
    />
  );
}

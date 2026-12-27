"use client";
import { type ReactNode, useEffect, useRef } from "react";
import { motionOff } from "@/lib/kolam/motion";
import { useReducedMotion } from "@/lib/kolam/utils";
import { cn } from "@/lib/utils";

/** Shades between the resting color and the accent. */
const SHADES = 8;
const RIPPLE_MS = 1100;

/** One word across the full width, printed in dots that part around the pointer. Press it to send a ripple. */
export function HalftoneWord({
  text,
  gap: widestGap = 6,
  reach: widestReach = 90,
  crop = 0.2,
  accent = "var(--chart-1)",
  backToTop = "Back to top",
  onBackToTop = () => window.scrollTo({ top: 0, behavior: motionOff() ? "auto" : "smooth" }),
  className,
}: {
  text: string;
  /** Space between dots in px. Narrow screens get finer dots. */
  gap?: number;
  /** How far from the pointer dots move, in px. Less on narrow screens. */
  reach?: number;
  /** Share of the word cut off by the bottom edge, from 0 to 1. */
  crop?: number;
  /** Any CSS color, for dots that are out of place. */
  accent?: string;
  /** Label of the button in the corner. Pass null for none. */
  backToTop?: ReactNode;
  /** Scrolls the window up, unless your page scrolls inside something else. */
  onBackToTop?: () => void;
  className?: string;
}) {
  const box = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const reduced = useReducedMotion();

  useEffect(() => {
    const el = box.current!,
      c = canvas.current!,
      g = c.getContext("2d");
    if (!g) return;
    let w = 0,
      h = 0,
      count = 0,
      frame = 0,
      last = 0,
      gone = false,
      gap = widestGap,
      reach = widestReach;
    // Seven numbers for each dot: home x and y, radius, how far it is from home (x, y), and its speed (x, y).
    const SIZE = 7;
    let dots = new Float32Array(0);
    let mouse: { x: number; y: number } | null = null;
    let ripples: { x: number; y: number; at: number }[] = [];

    /** Prints the word small, then turns how full each cell is into a dot size. */
    const build = () => {
      w = el.clientWidth;
      gap = Math.max(2, Math.min(widestGap, w / 160));
      reach = Math.min(widestReach, w / 9);
      const o = document.createElement("canvas"),
        og = o.getContext("2d", { willReadFrequently: true });
      if (!w || !og || !text.trim()) return;
      const font = (px: number) => `800 ${px}px ${getComputedStyle(c).fontFamily}`;
      og.font = font(100);
      const m = og.measureText(text),
        k = (w - gap * 2) / (m.actualBoundingBoxLeft + m.actualBoundingBoxRight);
      const up = m.actualBoundingBoxAscent * k;
      h = Math.round((up + m.actualBoundingBoxDescent * k) * (1 - crop) + gap);

      const fine = 4, // samples along each side of a cell
        cols = Math.floor(w / gap),
        rows = Math.ceil(h / gap),
        s = fine / gap;
      o.width = cols * fine;
      o.height = rows * fine;
      og.scale(s, s);
      og.font = font(100 * k);
      og.fillText(text, gap + m.actualBoundingBoxLeft * k, gap + up);
      const px = og.getImageData(0, 0, o.width, o.height).data;
      dots = new Float32Array(cols * rows * SIZE);
      count = 0;
      for (let y = 0; y < rows; y++)
        for (let x = 0; x < cols; x++) {
          let sum = 0;
          for (let j = 0; j < fine; j++)
            for (let i = 0; i < fine; i++) sum += px[((y * fine + j) * o.width + x * fine + i) * 4 + 3];
          const r = Math.sqrt(sum / (255 * fine * fine)) * gap * 0.5;
          if (r < 0.5) continue;
          dots.set([(x + 0.5) * gap, (y + 0.5) * gap, r], count++ * SIZE);
        }

      const d = window.devicePixelRatio || 1;
      c.width = w * d;
      c.height = h * d;
      c.style.height = `${h}px`;
      g.setTransform(d, 0, 0, d, 0, 0);
    };

    /** Moves every dot a little toward where it should be. Says whether any still has to move. */
    const step = (now: number) => {
      let busy = ripples.length > 0;
      const hole = reach * 0.42;
      for (let n = 0; n < count; n++) {
        const i = n * SIZE,
          x = dots[i],
          y = dots[i + 1];
        let tx = 0,
          ty = 0;
        const push = (from: { x: number; y: number }, by: (d: number) => number) => {
          const dx = x - from.x,
            dy = y - from.y,
            d = Math.hypot(dx, dy) || 1,
            amount = by(d);
          tx += (dx / d) * amount;
          ty += (dy / d) * amount;
        };
        // Closer dots go further, which leaves a clear hole with a dense rim.
        if (mouse && Math.abs(x - mouse.x) < reach && Math.abs(y - mouse.y) < reach)
          push(mouse, (d) => Math.max(0, 1 - d / reach) * hole);
        for (const r of ripples) {
          const age = (now - r.at) / RIPPLE_MS;
          push(r, (d) => 16 * (1 - age) * Math.exp(-(((d - age * 700) / 55) ** 2)));
        }
        dots[i + 5] = (dots[i + 5] + (tx - dots[i + 3]) * 0.045) * 0.8;
        dots[i + 6] = (dots[i + 6] + (ty - dots[i + 4]) * 0.045) * 0.8;
        dots[i + 3] += dots[i + 5];
        dots[i + 4] += dots[i + 6];
        if (!busy && (Math.abs(tx - dots[i + 3]) > 0.05 || Math.abs(ty - dots[i + 4]) > 0.05)) busy = true;
      }
      return busy;
    };

    const draw = () => {
      const css = getComputedStyle(c),
        paths = Array.from({ length: SHADES + 1 }, () => new Path2D()),
        used = new Set<number>();
      for (let n = 0; n < count; n++) {
        const i = n * SIZE,
          x = dots[i] + dots[i + 3],
          y = dots[i + 1] + dots[i + 4],
          r = dots[i + 2];
        const shade = Math.min(SHADES, Math.round((Math.hypot(dots[i + 3], dots[i + 4]) / (reach * 0.36)) * SHADES));
        used.add(shade);
        paths[shade].moveTo(x + r, y);
        paths[shade].arc(x, y, r, 0, 6.2832);
      }
      g.clearRect(0, 0, w, h);
      for (const shade of used) {
        g.globalAlpha = 1;
        g.fillStyle = css.color;
        g.fill(paths[shade]);
        if (!shade) continue;
        // The accent sits on the canvas as its outline color, so the browser works out variables.
        g.globalAlpha = shade / SHADES;
        g.fillStyle = css.outlineColor;
        g.fill(paths[shade]);
      }
      g.globalAlpha = 1;
    };

    const tick = (now: number) => {
      ripples = ripples.filter((r) => now - r.at < RIPPLE_MS);
      // Same speed on a 60 Hz and a 120 Hz screen.
      const steps = Math.min(4, Math.max(1, Math.round((now - last) / 8.33)));
      last = now;
      let busy = false;
      for (let s = 0; s < steps; s++) busy = step(now);
      draw();
      frame = busy ? requestAnimationFrame(tick) : 0;
    };
    const wake = () => {
      if (frame || gone) return;
      last = performance.now();
      frame = requestAnimationFrame(tick);
    };
    const rebuild = () => {
      if (gone) return;
      build();
      draw();
    };

    const size = new ResizeObserver(() => el.clientWidth !== w && rebuild());
    size.observe(el);
    rebuild();
    void document.fonts?.ready.then(rebuild);
    // Dots at rest are not redrawn, so a change of theme has to ask for it.
    const theme = new MutationObserver(draw);
    theme.observe(document.documentElement, { attributes: true, attributeFilter: ["class", "style", "data-theme"] });

    const place = (e: globalThis.PointerEvent) => {
      const r = c.getBoundingClientRect(),
        zoom = r.width / w || 1;
      return { x: (e.clientX - r.left) / zoom, y: (e.clientY - r.top) / zoom };
    };
    const move = (e: globalThis.PointerEvent) => {
      mouse = place(e);
      wake();
    };
    const down = (e: globalThis.PointerEvent) => {
      ripples.push({ ...place(e), at: performance.now() });
      wake();
    };
    const out = () => {
      mouse = null;
      wake();
    };
    if (!reduced) {
      c.addEventListener("pointermove", move);
      c.addEventListener("pointerdown", down);
      c.addEventListener("pointerleave", out);
      c.addEventListener("pointercancel", out);
    }
    return () => {
      gone = true;
      cancelAnimationFrame(frame);
      size.disconnect();
      theme.disconnect();
      c.removeEventListener("pointermove", move);
      c.removeEventListener("pointerdown", down);
      c.removeEventListener("pointerleave", out);
      c.removeEventListener("pointercancel", out);
    };
  }, [text, widestGap, widestReach, crop, accent, reduced]);

  return (
    <div
      ref={box}
      className={cn("relative w-full overflow-hidden border-t border-border bg-card text-foreground", className)}
    >
      <span className="sr-only">{text}</span>
      {backToTop && (
        <button
          type="button"
          onClick={onBackToTop}
          className="mt-2 mr-2 ml-auto block cursor-pointer rounded-full bg-card/85 px-3 py-1.5 font-mono text-[11px] text-muted-foreground transition-[color,scale] hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring active:scale-[.97] sm:absolute sm:top-5 sm:right-5 sm:m-0"
        >
          {backToTop} <span aria-hidden>↑</span>
        </button>
      )}
      <canvas ref={canvas} aria-hidden className="block w-full" style={{ outlineColor: accent }} />
    </div>
  );
}

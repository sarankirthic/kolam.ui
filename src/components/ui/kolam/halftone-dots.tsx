"use client";
import { useEffect, useRef } from "react";
import { cn } from "@/lib/utils";
import { clamp, useReducedMotion } from "@/lib/kolam/utils";

/** Turns an image, or a slow built-in wave, into printed dots that swell near the pointer. */
export function HalftoneDots({
  src,
  gap = 9,
  color,
  label = "Halftone pattern",
  className,
}: {
  src?: string;
  gap?: number;
  color?: string;
  label?: string;
  className?: string;
}) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const reduced = useReducedMotion();
  useEffect(() => {
    const c = canvas.current!,
      g = c.getContext("2d")!;
    let frame = 0,
      w = 0,
      h = 0,
      tones: number[] | null = null,
      visible = true;
    const mouse = { x: -999, y: -999 };
    const image = src ? new Image() : null;
    const sample = () => {
      if (!image?.naturalWidth || !w) return;
      const cols = Math.ceil(w / gap),
        rows = Math.ceil(h / gap),
        o = document.createElement("canvas");
      o.width = cols;
      o.height = rows;
      const og = o.getContext("2d")!,
        k = Math.max(cols / image.naturalWidth, rows / image.naturalHeight);
      og.drawImage(
        image,
        (cols - image.naturalWidth * k) / 2,
        (rows - image.naturalHeight * k) / 2,
        image.naturalWidth * k,
        image.naturalHeight * k,
      );
      const px = og.getImageData(0, 0, cols, rows).data;
      tones = Array.from(
        { length: cols * rows },
        (_, i) => 1 - (px[i * 4] * 0.3 + px[i * 4 + 1] * 0.59 + px[i * 4 + 2] * 0.11) / 255,
      );
    };
    const draw = (t: number) => {
      const cols = Math.ceil(w / gap),
        rows = Math.ceil(h / gap);
      g.clearRect(0, 0, w, h);
      g.fillStyle = color ?? getComputedStyle(c).color;
      g.beginPath();
      for (let y = 0; y < rows; y++)
        for (let x = 0; x < cols; x++) {
          const cx = (x + 0.5) * gap,
            cy = (y + 0.5) * gap;
          const tone = tones
            ? tones[y * cols + x]
            : 0.5 +
              0.5 *
                Math.sin(Math.hypot(cx - w * 0.3, cy - h * 0.6) * 0.022 - t * 0.0007) *
                Math.cos(cx * 0.009 + cy * 0.006 + t * 0.0003);
          const near = Math.max(0, 1 - Math.hypot(cx - mouse.x, cy - mouse.y) / 90);
          const r = clamp(tone * 0.52 + near * 0.3, 0, 0.62) * gap;
          if (r > 0.3) {
            g.moveTo(cx + r, cy);
            g.arc(cx, cy, r, 0, 6.2832);
          }
        }
      g.fill();
      // The wave always moves. A picture only needs a new frame when the pointer does.
      if (!reduced && visible && !src) frame = requestAnimationFrame(draw);
    };
    const redraw = () => {
      cancelAnimationFrame(frame);
      draw(performance.now());
    };
    const resize = new ResizeObserver(() => {
      const d = window.devicePixelRatio || 1;
      w = c.clientWidth;
      h = c.clientHeight;
      c.width = w * d;
      c.height = h * d;
      g.setTransform(d, 0, 0, d, 0, 0);
      sample();
      redraw();
    });
    resize.observe(c);
    const seen = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      if (visible) redraw();
    });
    seen.observe(c);
    if (image) {
      image.crossOrigin = "anonymous";
      image.onload = () => {
        sample();
        redraw();
      };
      image.src = src!;
    }
    const queue = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(draw);
    };
    const move = (e: globalThis.PointerEvent) => {
      const r = c.getBoundingClientRect();
      mouse.x = e.clientX - r.left;
      mouse.y = e.clientY - r.top;
      if (src) queue();
    };
    const leave = () => {
      mouse.x = mouse.y = -999;
      if (src) queue();
    };
    c.addEventListener("pointermove", move);
    c.addEventListener("pointerleave", leave);
    return () => {
      cancelAnimationFrame(frame);
      resize.disconnect();
      seen.disconnect();
      c.removeEventListener("pointermove", move);
      c.removeEventListener("pointerleave", leave);
    };
  }, [src, gap, color, reduced]);
  return (
    <canvas
      ref={canvas}
      role="img"
      aria-label={label}
      className={cn("block h-64 w-full rounded-lg text-primary", className)}
    />
  );
}

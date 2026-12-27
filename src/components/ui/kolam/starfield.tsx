"use client";
import { useEffect, useRef } from "react";
import { cn } from "@/lib/utils";
import { useReducedMotion } from "@/lib/kolam/utils";

/** Stars drifting past, or rushing by. The pointer shifts the view a little. */
export function Starfield({
  count = 260,
  speed = 1,
  color = "#ffffff",
  paused,
  className,
}: {
  count?: number;
  /** 1 is a slow drift. Around 12, the stars stretch into lines. */
  speed?: number;
  /** Any CSS color. */
  color?: string;
  paused?: boolean;
  className?: string;
}) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const still = useReducedMotion() || !!paused;
  // Read on each frame, so a change of speed or color does not start the sky again.
  const latest = useRef({ speed, color });
  latest.current = { speed, color };
  useEffect(() => {
    const c = canvas.current!,
      g = c.getContext("2d")!;
    const make = () => ({ x: Math.random() * 2 - 1, y: Math.random() * 2 - 1, z: 0.05 + Math.random() * 0.95, size: 0.5 + Math.random() });
    const stars = Array.from({ length: count }, make);
    const look = { x: 0, y: 0, toX: 0, toY: 0 };
    let w = 0,
      h = 0,
      frame = 0,
      last = 0,
      visible = true,
      pace = latest.current.speed;
    const draw = (seconds: number) => {
      // Eases into a new speed.
      pace += (latest.current.speed - pace) * Math.min(1, seconds * 3);
      look.x += (look.toX - look.x) * Math.min(1, seconds * 4);
      look.y += (look.toY - look.y) * Math.min(1, seconds * 4);
      g.clearRect(0, 0, w, h);
      g.strokeStyle = latest.current.color;
      g.lineCap = "round";
      const wide = Math.max(w, h) * 0.5;
      const place = (x: number, y: number, z: number) => [w / 2 + (x / z) * wide * 0.5 - (look.x * 14) / z, h / 2 + (y / z) * wide * 0.5 - (look.y * 14) / z] as const;
      for (const s of stars) {
        s.z -= seconds * 0.035 * pace;
        if (s.z <= 0.03) Object.assign(s, make(), { z: 1 });
        const [x, y] = place(s.x, s.y, s.z);
        if (x < -40 || x > w + 40 || y < -40 || y > h + 40) continue;
        const [tx, ty] = place(s.x, s.y, s.z + 0.0035 * pace);
        g.globalAlpha = Math.min(1, (1 - s.z) * 1.5 + 0.08);
        g.lineWidth = Math.min(3, (s.size * 0.5) / s.z ** 0.6);
        g.beginPath();
        g.moveTo(tx, ty);
        // A line with no length would not be drawn at all.
        g.lineTo(x + 0.1, y);
        g.stroke();
      }
      g.globalAlpha = 1;
    };
    const loop = (now: number) => {
      frame = requestAnimationFrame(loop);
      draw(Math.min(0.05, (now - last) / 1000));
      last = now;
    };
    const start = () => {
      cancelAnimationFrame(frame);
      last = performance.now();
      draw(0);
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
    // On the window, because content on top of the sky would otherwise block the pointer.
    const point = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      const r = c.getBoundingClientRect();
      look.toX = Math.max(-1, Math.min(1, (e.clientX - r.left) / (r.width || 1) - 0.5));
      look.toY = Math.max(-1, Math.min(1, (e.clientY - r.top) / (r.height || 1) - 0.5));
    };
    window.addEventListener("pointermove", point);
    return () => {
      cancelAnimationFrame(frame);
      size.disconnect();
      seen.disconnect();
      window.removeEventListener("pointermove", point);
    };
  }, [count, still]);
  return <canvas ref={canvas} aria-hidden className={cn("block h-64 w-full bg-[#0c0d14]", className)} />;
}

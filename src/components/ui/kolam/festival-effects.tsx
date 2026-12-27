"use client";
import { useEffect, useRef } from "react";
import { cn } from "@/lib/utils";
import { useReducedMotion } from "@/lib/kolam/utils";

export type Festival = "diwali" | "holi" | "kites";
const BRIGHT = ["#ff2e7e", "#ffb400", "#00b7a8", "#7a3cff", "#2f8bff", "#ff6a1a", "#3cc34a"];

type Scene = {
  resize?: () => void;
  draw: (seconds: number, time: number) => void;
  /** Where someone pressed, in px from the top left. */
  press?: (x: number, y: number) => void;
};
type Stage = { g: CanvasRenderingContext2D; size: { w: number; h: number }; amount: number };
const between = (a: number, b: number) => a + Math.random() * (b - a);

/** A row of clay lamps with flickering flames, and sparks drifting up. */
function diwali({ g, size, amount }: Stage): Scene {
  let sparks: { x: number; y: number; v: number; life: number; r: number }[] = [];
  const glow = (x: number, y: number, r: number, alpha: number) => {
    const light = g.createRadialGradient(x, y, 0, x, y, r);
    light.addColorStop(0, `rgba(255,184,77,${alpha})`);
    light.addColorStop(1, "rgba(255,140,40,0)");
    g.fillStyle = light;
    g.fillRect(x - r, y - r, r * 2, r * 2);
  };
  return {
    draw(seconds, time) {
      const count = Math.max(1, Math.round((size.w / 110) * amount));
      const base = size.h - 12;
      for (let i = 0; i < count; i++) {
        const x = ((i + 0.5) / count) * size.w;
        const flicker = Math.sin(time * 9 + i * 2.1) * 0.5 + Math.sin(time * 23 + i * 5.3) * 0.3;
        const tall = 17 + flicker * 2.5,
          lean = Math.sin(time * 2.3 + i) * 1.8;
        glow(x, base - 22, 62 + flicker * 5, 0.42);
        const flame = (scale: number, color: string) => {
          const h = tall * scale,
            w = 5 * scale;
          g.fillStyle = color;
          g.beginPath();
          g.moveTo(x + lean, base - 12 - h);
          g.bezierCurveTo(x + w * 0.6, base - 12 - h * 0.6, x + w, base - 12 - h * 0.3, x, base - 11);
          g.bezierCurveTo(x - w, base - 12 - h * 0.3, x - w * 0.6, base - 12 - h * 0.6, x + lean, base - 12 - h);
          g.fill();
        };
        flame(1, "#ff9d2e");
        flame(0.6, "#ffe9a8");
        g.fillStyle = "#b4532a";
        g.beginPath();
        g.moveTo(x - 17, base - 12);
        g.quadraticCurveTo(x, base - 6, x + 17, base - 12);
        g.quadraticCurveTo(x + 11, base + 3, x, base + 3);
        g.quadraticCurveTo(x - 11, base + 3, x - 17, base - 12);
        g.fill();
        if (Math.random() < seconds * 0.9)
          sparks.push({ x: x + between(-4, 4), y: base - 30, v: between(18, 42), life: 1, r: between(0.7, 1.7) });
      }
      sparks = sparks.filter((s) => (s.life -= seconds * 0.32) > 0);
      for (const s of sparks) {
        s.y -= s.v * seconds;
        s.x += Math.sin(time * 2 + s.v) * 9 * seconds;
        g.globalAlpha = Math.min(1, s.life * 1.5);
        g.fillStyle = "#ffcf70";
        g.beginPath();
        g.arc(s.x, s.y, s.r, 0, 7);
        g.fill();
      }
      g.globalAlpha = 1;
    },
  };
}

/** Puffs of colored powder. Press anywhere to throw one. */
function holi({ g, size, amount }: Stage): Scene {
  type Grain = { x: number; y: number; vx: number; vy: number; r: number; life: number; color: string };
  let grains: Grain[] = [];
  let next = 0;
  const burst = (x: number, y: number) => {
    const color = BRIGHT[Math.floor(Math.random() * BRIGHT.length)];
    for (let i = 0; i < 90; i++) {
      const turn = Math.random() * 6.3,
        v = 210 * Math.sqrt(Math.random());
      // Many fine grains, and a few wide soft ones that read as a cloud.
      const cloud = i % 7 === 0;
      grains.push({
        x,
        y,
        vx: Math.cos(turn) * v * (cloud ? 0.45 : 1),
        vy: Math.sin(turn) * v * (cloud ? 0.45 : 1) - 30,
        r: cloud ? between(20, 44) : between(0.8, 2.6),
        life: between(0.75, 1),
        color,
      });
    }
    if (grains.length > 1200) grains = grains.slice(-1200);
  };
  return {
    press: burst,
    draw(seconds, time) {
      if (time >= next) {
        burst(between(0.1, 0.9) * size.w, between(0.2, 0.8) * size.h);
        next = time + between(0.7, 1.5) / Math.max(0.1, amount);
      }
      const drag = Math.exp(-2.6 * seconds);
      grains = grains.filter((p) => (p.life -= seconds * 0.36) > 0);
      for (const p of grains) {
        p.vx *= drag;
        p.vy = p.vy * drag + 14 * seconds;
        p.x += p.vx * seconds;
        p.y += p.vy * seconds;
        g.globalAlpha = p.life * (p.r > 10 ? 0.1 : 0.85);
        g.fillStyle = p.color;
        g.beginPath();
        g.arc(p.x, p.y, p.r * (p.r > 10 ? 1.7 - p.life * 0.7 : 1), 0, 7);
        g.fill();
      }
      g.globalAlpha = 1;
    },
  };
}

/** Paper kites pulling at their strings, as on the rooftops at Sankranti. */
function kites({ g, size, amount }: Stage): Scene {
  let list: { x: number; y: number; s: number; phase: number; a: string; b: string }[] = [];
  const setup = () => {
    const count = Math.max(1, Math.round(Math.min(9, 2 + size.w / 170) * amount));
    list = Array.from({ length: count }, (_, i) => ({
      x: (i + 0.5 + between(-0.25, 0.25)) / count,
      y: between(0.16, 0.56),
      s: between(13, 25),
      phase: Math.random() * 6.3,
      a: BRIGHT[i % BRIGHT.length],
      b: BRIGHT[(i + 3) % BRIGHT.length],
    }));
  };
  return {
    resize: setup,
    draw(_, time) {
      for (const k of list) {
        const t = time * 0.7 + k.phase;
        const x = k.x * size.w + Math.sin(t) * 34 + Math.sin(t * 2.7) * 7,
          y = k.y * size.h + Math.sin(t * 1.6) * 16;
        const tilt = Math.cos(t) * 0.38 + Math.sin(t * 3.1) * 0.06;
        g.strokeStyle = "rgba(128,128,128,.55)";
        g.lineWidth = 0.8;
        g.beginPath();
        g.moveTo(x, y);
        g.quadraticCurveTo(x - 10, y + (size.h - y) * 0.6, k.x * size.w - 40, size.h);
        g.stroke();
        g.save();
        g.translate(x, y);
        g.rotate(tilt);
        const { s } = k;
        const half = (side: number, color: string) => {
          g.fillStyle = color;
          g.beginPath();
          g.moveTo(0, -s);
          g.lineTo(side * s * 0.92, 0);
          g.lineTo(0, s);
          g.fill();
        };
        half(-1, k.a);
        half(1, k.b);
        g.fillStyle = k.a;
        g.beginPath();
        g.moveTo(0, s * 0.9);
        g.lineTo(s * 0.32, s * 1.4);
        g.lineTo(-s * 0.32, s * 1.4);
        g.fill();
        g.strokeStyle = "rgba(0,0,0,.35)";
        g.beginPath();
        g.moveTo(0, -s);
        g.lineTo(0, s);
        g.moveTo(-s * 0.92, 0);
        g.quadraticCurveTo(0, -s * 0.75, s * 0.92, 0);
        g.stroke();
        g.restore();
      }
    },
  };
}
const scenes = { diwali, holi, kites };

/** Lamps, colored powder or kites over any box. Put it inside a `relative` parent. It never blocks clicks. */
export function FestivalEffects({
  festival,
  amount = 1,
  paused,
  className,
}: {
  festival: Festival;
  /** How much of it there is. 1 is normal. */
  amount?: number;
  paused?: boolean;
  /** Use "fixed inset-0" to cover the whole window. */
  className?: string;
}) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const still = useReducedMotion() || !!paused;
  const halted = useRef(still);
  const refresh = useRef(() => {});
  useEffect(() => {
    halted.current = still;
    refresh.current();
  }, [still]);
  useEffect(() => {
    const c = canvas.current!,
      g = c.getContext("2d")!,
      size = { w: 0, h: 0 };
    const scene = scenes[festival]({ g, size, amount });
    let frame = 0,
      last = 0,
      time = 0,
      visible = true;
    const paint = (seconds: number) => {
      time += seconds;
      g.clearRect(0, 0, size.w, size.h);
      scene.draw(seconds, time);
    };
    const loop = (now: number) => {
      frame = requestAnimationFrame(loop);
      const seconds = Math.min(0.05, (now - last) / 1000);
      last = now;
      paint(seconds);
    };
    const start = () => {
      cancelAnimationFrame(frame);
      last = performance.now();
      if (!size.w) return;
      if (visible && !halted.current) frame = requestAnimationFrame(loop);
      // Still pictures need a moment of made-up time, or powder would have nothing to show.
      else if (!time) for (let i = 0; i < 12; i++) paint(0.03);
    };
    refresh.current = start;
    const resize = new ResizeObserver(() => {
      const d = Math.min(window.devicePixelRatio || 1, 2);
      size.w = c.clientWidth;
      size.h = c.clientHeight;
      c.width = Math.round(size.w * d);
      c.height = Math.round(size.h * d);
      g.setTransform(d, 0, 0, d, 0, 0);
      scene.resize?.();
      if (time) paint(0);
      start();
    });
    resize.observe(c);
    const seen = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      start();
    });
    seen.observe(c);
    const parent = c.parentElement!;
    const press = (e: PointerEvent) => {
      if (halted.current) return;
      const r = c.getBoundingClientRect();
      scene.press?.(e.clientX - r.left, e.clientY - r.top);
    };
    parent.addEventListener("pointerdown", press);
    return () => {
      cancelAnimationFrame(frame);
      refresh.current = () => {};
      resize.disconnect();
      seen.disconnect();
      parent.removeEventListener("pointerdown", press);
    };
  }, [festival, amount]);
  return <canvas ref={canvas} aria-hidden className={cn("pointer-events-none absolute inset-0 size-full", className)} />;
}

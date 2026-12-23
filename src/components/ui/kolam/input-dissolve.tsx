"use client";
import { type FormEvent, useEffect, useRef, useState } from "react";
import { TbCornerDownLeft } from "react-icons/tb";
import { Button } from "@/components/ui/kolam/button";
import { fieldClass } from "@/components/ui/kolam/input";
import { cn } from "@/lib/utils";
import { clamp, useReducedMotion } from "@/lib/kolam/utils";

/** On submit, the typed text breaks into dots and drifts off, then the field is ready again. */
export function InputDissolve({
  onSubmit,
  placeholder,
  label,
  className,
}: {
  onSubmit?: (v: string) => void;
  placeholder?: string;
  label: string;
  className?: string;
}) {
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  const canvas = useRef<HTMLCanvasElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const reduced = useReducedMotion();
  const frame = useRef(0);
  useEffect(() => () => cancelAnimationFrame(frame.current), []);

  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (!text.trim() || busy) return;
    onSubmit?.(text);
    setText("");
    if (reduced) return;
    const c = canvas.current!,
      el = input.current!,
      dpr = window.devicePixelRatio || 1;
    const w = el.clientWidth,
      h = el.clientHeight,
      style = getComputedStyle(el);
    c.width = w * dpr;
    c.height = h * dpr;
    const g = c.getContext("2d", { willReadFrequently: true })!;
    g.scale(dpr, dpr);
    g.font = `${style.fontWeight} ${style.fontSize} ${style.fontFamily}`;
    g.fillStyle = style.color;
    g.textBaseline = "middle";
    g.fillText(text, parseFloat(style.paddingLeft), h / 2 + 1);
    const px = g.getImageData(0, 0, c.width, c.height).data;
    const dots: { x: number; y: number; vx: number; vy: number; d: number }[] = [];
    const gap = Math.max(1, Math.round(1.4 * dpr));
    for (let y = 0; y < c.height; y += gap)
      for (let x = 0; x < c.width; x += gap)
        if (px[(y * c.width + x) * 4 + 3] > 110)
          dots.push({
            x: x / dpr,
            y: y / dpr,
            vx: 0.4 + Math.random() * 1.1,
            vy: (Math.random() - 0.5) * 0.9,
            d: (x / dpr) * 1.6 + Math.random() * 120,
          });
    setBusy(true);
    const start = performance.now();
    const tick = (now: number) => {
      const t = now - start;
      let alive = false;
      g.clearRect(0, 0, w, h);
      for (const p of dots) {
        const life = clamp((t - p.d) / 480, 0, 1);
        if (life >= 1) continue;
        alive = true;
        g.globalAlpha = 1 - life;
        g.fillRect(p.x + p.vx * life * 26, p.y + p.vy * life * 22, 1.3, 1.3);
      }
      g.globalAlpha = 1;
      if (alive) frame.current = requestAnimationFrame(tick);
      else setBusy(false);
    };
    frame.current = requestAnimationFrame(tick);
  };
  return (
    <form onSubmit={submit} className={cn("relative w-full", className)}>
      <input
        ref={input}
        aria-label={label}
        value={text}
        onChange={(e) => setText(e.target.value)}
        placeholder={busy ? "" : placeholder}
        className={cn(fieldClass, "h-11 px-4 pe-12 text-base")}
      />
      <canvas
        ref={canvas}
        aria-hidden
        className="pointer-events-none absolute inset-0 size-full"
        style={{ display: busy ? undefined : "none" }}
      />
      <Button
        type="submit"
        size="icon-sm"
        aria-label="Send"
        disabled={!text.trim()}
        className="absolute end-1.5 top-1.5"
      >
        <TbCornerDownLeft />
      </Button>
    </form>
  );
}

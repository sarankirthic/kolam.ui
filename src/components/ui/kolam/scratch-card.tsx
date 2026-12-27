"use client";
import { type ReactNode, useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/kolam/button";
import { cn } from "@/lib/utils";

/** Rub off the cover to see what is under it. The rest clears once enough is gone. */
export function ScratchCard({
  children,
  prompt = "Scratch here",
  enough = 0.45,
  brush = 38,
  onReveal,
  className,
}: {
  children: ReactNode;
  /** Printed on the cover. */
  prompt?: string;
  /** Share of the cover, from 0 to 1, to rub off before the rest clears. */
  enough?: number;
  /** Width of the scratch in px. */
  brush?: number;
  onReveal?: () => void;
  className?: string;
}) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const last = useRef<[number, number] | null>(null);
  const [open, setOpen] = useState(false);
  useEffect(() => {
    const c = canvas.current;
    if (!c || open) return;
    const paint = () => {
      const d = Math.min(window.devicePixelRatio || 1, 2),
        g = c.getContext("2d")!,
        w = c.clientWidth,
        h = c.clientHeight;
      c.width = w * d;
      c.height = h * d;
      g.scale(d, d);
      const foil = g.createLinearGradient(0, 0, w, h);
      ["#b9bcc2", "#e6e8ec", "#a9adb5", "#dcdfe4", "#b3b7be"].forEach((color, i) => foil.addColorStop(i / 4, color));
      g.fillStyle = foil;
      g.fillRect(0, 0, w, h);
      g.fillStyle = "rgb(60 64 72 / .16)";
      for (let y = 9; y < h; y += 14) for (let x = 9 + (Math.round(y / 14) % 2) * 7; x < w; x += 14) g.fillRect(x, y, 1.5, 1.5);
      g.fillStyle = "#3d424b";
      g.font = `600 16px ${getComputedStyle(c).fontFamily}`;
      g.textAlign = "center";
      g.textBaseline = "middle";
      g.fillText(prompt, w / 2, h / 2);
    };
    const o = new ResizeObserver(paint);
    o.observe(c);
    return () => o.disconnect();
  }, [open, prompt]);

  const reveal = () => {
    setOpen(true);
    onReveal?.();
  };
  const rub = (x: number, y: number) => {
    const g = canvas.current!.getContext("2d")!;
    g.globalCompositeOperation = "destination-out";
    g.lineWidth = brush;
    g.lineCap = "round";
    g.beginPath();
    g.moveTo(...(last.current ?? ([x - 0.1, y] as [number, number])));
    g.lineTo(x, y);
    g.stroke();
    g.globalCompositeOperation = "source-over";
    last.current = [x, y];
  };
  const check = () => {
    last.current = null;
    const c = canvas.current;
    if (!c || !c.width || !c.height) return;
    const { data } = c.getContext("2d")!.getImageData(0, 0, c.width, c.height);
    let clear = 0,
      seen = 0;
    // One pixel in 40 is plenty to judge by.
    for (let i = 3; i < data.length; i += 160) {
      seen++;
      if (data[i] < 40) clear++;
    }
    if (clear / seen >= enough) reveal();
  };
  return (
    <div className={cn("group/scratch relative w-full max-w-sm overflow-hidden rounded-xl bg-card shadow-raised", className)}>
      <div inert={!open} aria-hidden={!open} className="grid min-h-44 place-items-center p-6 text-center">
        {children}
      </div>
      <canvas
        ref={canvas}
        aria-hidden
        onPointerDown={(e) => {
          e.currentTarget.setPointerCapture(e.pointerId);
          rub(e.nativeEvent.offsetX, e.nativeEvent.offsetY);
        }}
        onPointerMove={(e) => e.currentTarget.hasPointerCapture(e.pointerId) && rub(e.nativeEvent.offsetX, e.nativeEvent.offsetY)}
        onPointerUp={check}
        onPointerCancel={check}
        className={cn("absolute inset-0 size-full cursor-grab touch-none transition-opacity duration-300 active:cursor-grabbing", open && "pointer-events-none opacity-0")}
      />
      {/* For keyboards and screen readers, which cannot scratch. */}
      {!open && (
        <Button size="sm" className="absolute end-3 bottom-3 opacity-0 focus-visible:opacity-100" onClick={reveal}>
          Reveal
        </Button>
      )}
    </div>
  );
}

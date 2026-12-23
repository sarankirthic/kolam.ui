"use client";
import { type PointerEvent, useEffect, useState } from "react";
import { Input } from "@/components/ui/kolam/input";
import { cn } from "@/lib/utils";
import { clamp, useControlled } from "@/lib/kolam/utils";

type HSV = { h: number; s: number; v: number };
const hsvToHex = ({ h, s, v }: HSV) =>
  "#" +
  [5, 3, 1]
    .map((n) => {
      const k = (n + h / 60) % 6;
      return Math.round((v - v * s * Math.max(0, Math.min(k, 4 - k, 1))) * 255)
        .toString(16)
        .padStart(2, "0");
    })
    .join("");
const hexToHsv = (hex: string): HSV => {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);
  const v = Math.max(r, g, b),
    c = v - Math.min(r, g, b);
  const h = !c ? 0 : v === r ? ((g - b) / c) % 6 : v === g ? (b - r) / c + 2 : (r - g) / c + 4;
  return { h: (h * 60 + 360) % 360, s: v ? c / v : 0, v };
};
export function ColorPicker({
  value,
  defaultValue = "#0b5d66",
  onValueChange,
  presets = [],
  className,
}: {
  value?: string;
  defaultValue?: string;
  onValueChange?: (hex: string) => void;
  presets?: string[];
  className?: string;
}) {
  const [hex, set] = useControlled(value, defaultValue, onValueChange);
  const [hsv, setHsv] = useState(() => hexToHsv(hex));
  const [text, setText] = useState<string | null>(null);
  useEffect(() => {
    if (hsvToHex(hsv) !== hex) setHsv(hexToHsv(hex));
  }, [hex]);
  const update = (p: Partial<HSV>) => {
    const n = { ...hsv, ...p };
    setHsv(n);
    set(hsvToHex(n));
  };
  const drag = (e: PointerEvent) => {
    const r = e.currentTarget.getBoundingClientRect();
    update({ s: clamp((e.clientX - r.left) / r.width, 0, 1), v: 1 - clamp((e.clientY - r.top) / r.height, 0, 1) });
  };
  return (
    <div className={cn("grid w-60 gap-3 rounded-lg bg-card shadow-raised p-3", className)}>
      <div
        role="slider"
        tabIndex={0}
        aria-label="Saturation and brightness"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={Math.round(hsv.s * 100)}
        aria-valuetext={`Saturation ${Math.round(hsv.s * 100)}%, brightness ${Math.round(hsv.v * 100)}%`}
        onPointerDown={(e) => {
          e.currentTarget.setPointerCapture(e.pointerId);
          drag(e);
        }}
        onPointerMove={(e) => {
          if (e.currentTarget.hasPointerCapture(e.pointerId)) drag(e);
        }}
        onKeyDown={(e) => {
          const m: Record<string, Partial<HSV>> = {
            ArrowRight: { s: clamp(hsv.s + 0.02, 0, 1) },
            ArrowLeft: { s: clamp(hsv.s - 0.02, 0, 1) },
            ArrowUp: { v: clamp(hsv.v + 0.02, 0, 1) },
            ArrowDown: { v: clamp(hsv.v - 0.02, 0, 1) },
          };
          if (m[e.key]) {
            e.preventDefault();
            update(m[e.key]);
          }
        }}
        className="relative h-36 cursor-crosshair touch-none rounded-md"
        style={{
          background: `linear-gradient(to top, #000, transparent), linear-gradient(to right, #fff, hsl(${hsv.h} 100% 50%))`,
        }}
      >
        <span
          className="absolute size-5 -translate-1/2 rounded-full border-[2.5px] border-white shadow-[0_0_0_1px_#0006,0_3px_8px_#0005] transition-[scale] duration-200 ease-spring in-active:scale-114"
          style={{ left: `${hsv.s * 100}%`, top: `${100 - hsv.v * 100}%`, background: hex }}
        />
      </div>
      <input
        type="range"
        aria-label="Hue"
        min={0}
        max={359}
        value={Math.round(hsv.h)}
        onChange={(e) => update({ h: +e.target.value })}
        className="h-3 w-full appearance-none rounded-full bg-[linear-gradient(to_right,red,yellow,lime,aqua,blue,magenta,red)] [&::-moz-range-thumb]:size-4 [&::-moz-range-thumb]:rounded-full [&::-moz-range-thumb]:border-2 [&::-moz-range-thumb]:border-white [&::-moz-range-thumb]:bg-transparent [&::-webkit-slider-thumb]:size-4 [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:border-2 [&::-webkit-slider-thumb]:border-white [&::-webkit-slider-thumb]:shadow-[0_0_0_1px_#0006]"
      />
      <div className="flex items-center gap-2">
        <span
          className="size-9.5 shrink-0 rounded-md transition-colors duration-220 border border-border"
          style={{ background: hex }}
        />
        <Input
          aria-label="Hex color"
          value={text ?? hex}
          spellCheck={false}
          onBlur={() => setText(null)}
          className="font-mono"
          onChange={(e) => {
            const t = e.target.value;
            setText(t);
            const m = /^#?([0-9a-f]{6}|[0-9a-f]{3})$/i.exec(t.trim());
            if (m) set("#" + (m[1].length === 3 ? [...m[1]].map((c) => c + c).join("") : m[1]).toLowerCase());
          }}
        />
      </div>
      {presets.length > 0 && (
        <div className="stagger flex flex-wrap gap-2">
          {presets.map((p) => (
            <button
              key={p}
              type="button"
              aria-label={`Use ${p}`}
              aria-pressed={p === hex}
              onClick={() => set(p)}
              className={cn(
                "size-6 rounded-full shadow-[inset_0_0_0_1px_#0002] transition-[scale] duration-200 ease-spring hover:scale-106 active:scale-97",
                p === hex && "ring-2 ring-ring ring-offset-2 ring-offset-card",
              )}
              style={{ background: p }}
            />
          ))}
        </div>
      )}
    </div>
  );
}

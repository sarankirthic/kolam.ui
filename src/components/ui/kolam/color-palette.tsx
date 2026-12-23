"use client";
import { useState } from "react";
import { TbCheck } from "react-icons/tb";
import { Swap } from "@/lib/kolam/motion";
import { cn } from "@/lib/utils";
import { useCopy } from "@/lib/kolam/utils";

export type Swatch = { name: string; hex: string };
const luminance = (hex: string) => {
  const [r, g, b] = [1, 3, 5]
    .map((i) => parseInt(hex.slice(i, i + 2), 16) / 255)
    .map((c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
export const contrastRatio = (a: string, b: string) => {
  const [x, y] = [luminance(a), luminance(b)].sort((m, n) => n - m);
  return (x + 0.05) / (y + 0.05);
};
/** Click a swatch to copy it. Each one shows its contrast against the better of black or white text. */
export function ColorPalette({ swatches, className }: { swatches: Swatch[]; className?: string }) {
  const [copied, copy] = useCopy();
  const [last, setLast] = useState("");
  return (
    <ul
      className={cn(
        "stagger flex w-full flex-col overflow-hidden rounded-lg border border-border sm:flex-row",
        className,
      )}
    >
      {swatches.map((s) => {
        const ink = contrastRatio(s.hex, "#ffffff") >= contrastRatio(s.hex, "#000000") ? "#ffffff" : "#000000";
        return (
          <li key={s.hex} className="flex-1 transition-[flex-grow] duration-260 ease-spring sm:hover:flex-[1.9]">
            <button
              type="button"
              aria-label={`Copy ${s.name}, ${s.hex}`}
              onClick={() => {
                copy(s.hex);
                setLast(s.hex);
              }}
              className="flex w-full items-end justify-between gap-2 p-3 text-start -outline-offset-4! sm:h-52 sm:flex-col sm:items-start sm:justify-end"
              style={{ background: s.hex, color: ink }}
            >
              <span className="text-sm font-semibold">{s.name}</span>
              <span className="text-xs">
                <Swap id={copied && last === s.hex}>
                  {copied && last === s.hex ? (
                    <>
                      <TbCheck />
                      Copied
                    </>
                  ) : (
                    s.hex
                  )}
                </Swap>
                <br />
                {contrastRatio(s.hex, ink).toFixed(1)}:1
              </span>
            </button>
          </li>
        );
      })}
    </ul>
  );
}

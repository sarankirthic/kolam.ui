"use client";
import { useEffect, useId, useState } from "react";
import { cn } from "@/lib/utils";

/* After "Yautja Clock Background Pattern" by Niklas Knaack: https://codepen.io/NiklasKnaack/pen/MYbpEzP */

const WIDTH = 72;
const HEIGHT = 147;
/** The nine strokes of a digit, top to bottom. */
const STROKES = [
  "M36 10V33",
  "M4 41H29",
  "M43 41H68",
  "M29 53 12 70",
  "M41 53 58 70",
  "M12 87 29 104",
  "M60 87 43 104",
  "M43 117H68",
  "M36 125V147",
];
/** Which strokes are lit for 0 to 9. */
const DIGITS = ["1569", "123489", "1234568", "3689", "345689", "1246789", "456789", "124789", "12345689", "123456789"];

const timeNow = () => {
  const now = new Date();
  return [now.getHours(), now.getMinutes(), now.getSeconds()].map((n) => String(n).padStart(2, "0")).join("");
};

/** The current time as alien digits, repeated across the whole background. Read it as HHMMSS. */
export function GlyphClock({
  value,
  color,
  background,
  size = 30,
  dim = 0.35,
  className,
}: {
  /** Digits to show in place of the time. Anything else in the text is ignored. */
  value?: string;
  /** Any CSS color. Red by default. */
  color?: string;
  background?: string;
  /** Width of one digit in px. */
  size?: number;
  /** How visible the unlit strokes are, from 0 to 1. */
  dim?: number;
  className?: string;
}) {
  const id = `glyphs${useId().replace(/\W/g, "")}`;
  // Starts at zero, so the server and the browser draw the same thing first.
  const [time, setTime] = useState("000000");
  const digits = value?.replace(/\D/g, "") || time;
  const live = digits === time;

  useEffect(() => {
    if (!live) return;
    let timer = 0;
    const tick = () => {
      setTime(timeNow());
      timer = window.setTimeout(tick, 1000 - (Date.now() % 1000));
    };
    tick();
    return () => window.clearTimeout(timer);
  }, [live]);

  return (
    <svg
      aria-hidden
      className={cn("block h-64 w-full bg-[#faf5f4] text-[#c81e1e] dark:bg-black dark:text-[#ff1010]", className)}
      style={{ color, backgroundColor: background }}
    >
      <pattern
        id={id}
        width={WIDTH * digits.length}
        height={HEIGHT}
        patternUnits="userSpaceOnUse"
        patternTransform={`scale(${size / WIDTH})`}
      >
        <g fill="none" stroke="currentColor" strokeWidth="6" strokeLinecap="round">
          {[...digits].map((digit, i) => (
            <g key={i} transform={`translate(${i * WIDTH})`}>
              {STROKES.map((d, k) => (
                <path
                  key={d}
                  d={d}
                  className="transition-opacity duration-300 motion-reduce:transition-none"
                  style={{ opacity: DIGITS[+digit].includes(String(k + 1)) ? 1 : dim }}
                />
              ))}
            </g>
          ))}
        </g>
      </pattern>
      <rect width="100%" height="100%" fill={`url(#${id})`} />
    </svg>
  );
}

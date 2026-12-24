"use client";
import { useEffect, useRef } from "react";
import { cn } from "@/lib/utils";
import { useReducedMotion } from "@/lib/kolam/utils";

export const RAIN_CHARACTERS = {
  katakana: "アイウエオカキクケコサシスセソタチツテトナニヌネノハヒフヘホマミムメモヤユヨラリルレロワン0123456789",
  binary: "01",
  hex: "0123456789ABCDEF",
  letters: "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz<>/*+-=[]{}#$%&",
};

type Drop = { y: number; pace: number; length: number };

/** Whole letters, so scripts that join marks to letters, such as Tamil, stay in one piece. */
const lettersOf = (text: string) => {
  const found = [...new Intl.Segmenter().segment(text)].map((s) => s.segment).filter((s) => s.trim());
  return found.length ? found : [...RAIN_CHARACTERS.katakana];
};

/** Columns of characters falling down the screen. Put it behind your content, or let it fill a box. */
export function MatrixRain({
  characters = "katakana",
  color,
  background,
  head = true,
  speed = 1,
  size = 16,
  paused,
  className,
}: {
  /** A built-in set, or any text to use as the characters. */
  characters?: keyof typeof RAIN_CHARACTERS | (string & {});
  /** Any CSS color. Green by default, darker in the light theme. */
  color?: string;
  background?: string;
  /** Makes the lowest character of each column stand out: near white, or near black on a light background. */
  head?: boolean;
  /** 1 is normal, 2 is twice as fast. */
  speed?: number;
  /** Character size in px. */
  size?: number;
  paused?: boolean;
  className?: string;
}) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const still = useReducedMotion() || !!paused;
  const latest = useRef({ speed, head, still });
  const refresh = useRef(() => {});

  // Changing the speed or a color keeps the rain that is already falling.
  useEffect(() => {
    latest.current = { speed, head, still };
    refresh.current();
  }, [speed, head, still, color, background]);

  useEffect(() => {
    const c = canvas.current!,
      g = c.getContext("2d")!;
    const letters = lettersOf(Object.hasOwn(RAIN_CHARACTERS, characters) ? RAIN_CHARACTERS[characters as "hex"] : characters);
    const cell = Math.max(6, size);
    const any = () => Math.floor(Math.random() * letters.length);
    let frame = 0,
      last = 0,
      w = 0,
      h = 0,
      cols = 0,
      rows = 0,
      visible = true,
      ink = "",
      tip = "",
      font = "";
    let drops: Drop[] = [];
    let grid: number[] = [];

    const drop = (first: boolean): Drop => ({
      y: first ? Math.random() * rows * 1.6 - rows * 0.4 : -Math.random() * rows * 0.6,
      pace: 9 + Math.random() * 13,
      length: Math.round(8 + Math.random() * Math.max(6, rows * 0.7)),
    });

    /** One pixel painted with a color tells how light it is, in whatever form the color is written. */
    const lightness = (paint: string) => {
      g.save();
      g.setTransform(1, 0, 0, 1, 0, 0);
      g.globalAlpha = 1;
      g.clearRect(0, 0, 1, 1);
      g.fillStyle = paint;
      g.fillRect(0, 0, 1, 1);
      const [r, gr, b, a] = g.getImageData(0, 0, 1, 1).data;
      g.restore();
      return a ? (r * 0.3 + gr * 0.59 + b * 0.11) / 255 : null;
    };
    const readColors = () => {
      const style = getComputedStyle(c);
      ink = style.color;
      font = `600 ${cell * 0.95}px ${style.fontFamily}`;
      // With no background of its own, light text means the page behind is dark.
      const dark = (lightness(style.backgroundColor) ?? 1 - (lightness(ink) ?? 1)) < 0.5;
      tip = dark ? "#effff4" : "#04190d";
    };

    const draw = () => {
      g.clearRect(0, 0, w, h);
      g.font = font;
      g.textAlign = "center";
      g.textBaseline = "middle";
      drops.forEach((d, col) => {
        const bottom = Math.floor(d.y);
        for (let row = Math.max(0, bottom - d.length); row <= Math.min(bottom, rows - 1); row++) {
          const lead = row === bottom && latest.current.head;
          g.globalAlpha = lead ? 1 : (1 - (bottom - row) / (d.length + 1)) ** 1.4;
          g.fillStyle = lead ? tip : ink;
          // The last value squeezes wide letters into their column.
          g.fillText(letters[grid[row * cols + col]], (col + 0.5) * cell, (row + 0.5) * cell, cell * 1.1);
        }
      });
      g.globalAlpha = 1;
    };

    const step = (seconds: number) => {
      drops.forEach((d, col) => {
        const before = Math.floor(d.y);
        d.y += d.pace * latest.current.speed * seconds;
        for (let row = Math.max(0, before + 1); row <= Math.min(Math.floor(d.y), rows - 1); row++)
          grid[row * cols + col] = any();
        if (d.y - d.length > rows) drops[col] = drop(false);
      });
      // A few characters change on their own.
      for (let n = grid.length * 0.15 * seconds; n > Math.random(); n--)
        grid[Math.floor(Math.random() * grid.length)] = any();
    };

    const loop = (now: number) => {
      frame = requestAnimationFrame(loop);
      // Characters move a whole cell at a time, so 30 frames a second is plenty.
      if (now - last < 32) return;
      step(Math.min(0.1, (now - last) / 1000));
      last = now;
      draw();
    };
    const start = () => {
      cancelAnimationFrame(frame);
      if (!cols || !rows) return;
      readColors();
      draw();
      last = performance.now();
      if (visible && !latest.current.still) frame = requestAnimationFrame(loop);
    };
    refresh.current = start;

    const resize = new ResizeObserver(() => {
      const d = Math.min(window.devicePixelRatio || 1, 2);
      w = c.clientWidth;
      h = c.clientHeight;
      c.width = Math.round(w * d);
      c.height = Math.round(h * d);
      g.setTransform(d, 0, 0, d, 0, 0);
      cols = Math.ceil(w / cell);
      rows = Math.ceil(h / cell);
      grid = Array.from({ length: cols * rows }, any);
      drops = Array.from({ length: cols }, (_, i) => drops[i] ?? drop(true));
      start();
    });
    resize.observe(c);
    const seen = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      start();
    });
    seen.observe(c);
    // Themes are switched with a class or attribute on the page's root.
    const theme = new MutationObserver(start);
    theme.observe(document.documentElement, { attributes: true });
    return () => {
      cancelAnimationFrame(frame);
      refresh.current = () => {};
      resize.disconnect();
      seen.disconnect();
      theme.disconnect();
    };
  }, [characters, size]);

  return (
    <canvas
      ref={canvas}
      aria-hidden
      className={cn(
        "block h-64 w-full bg-[#f3f7f4] font-mono text-[#0b7a37] dark:bg-black dark:text-[#1fe05f]",
        className,
      )}
      style={{ color, backgroundColor: background }}
    />
  );
}

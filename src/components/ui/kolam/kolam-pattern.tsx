"use client";
import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { cn } from "@/lib/utils";
import { useReducedMotion } from "@/lib/kolam/utils";

/* A sikku kolam: closed lines looping around a grid of dots. Where two neighbouring dots are joined, the strands cross between them. */

/** Right, down, left, up. */
const SIDES = [
  [1, 0],
  [0, 1],
  [-1, 0],
  [0, -1],
];
/** Drawing units between two dots. Browsers measure curves only a unit or so long too roughly, which leaves loops open. */
const UNIT = 100;
const REST = 4000;
const FADE = 1200;

/** The same three numbers always give the same answer, from 0 to 1. */
function chance(seed: number, a: number, b: number) {
  let h = Math.imul(seed + 1, 0x9e3779b1) ^ Math.imul(a + 1, 0x165667b1) ^ Math.imul(b + 1, 0x27d4eb2f);
  h = Math.imul(h ^ (h >>> 15), 0x85ebca6b);
  h = Math.imul(h ^ (h >>> 13), 0xc2b2ae35);
  return ((h ^ (h >>> 16)) >>> 0) / 2 ** 32;
}

type Loop = { d: string; steps: number; far: number };

/** Follows each strand from dot to dot until it meets its own start. Middle loops come first. */
function traceLoops(cols: number, rows: number, seed: number, density: number) {
  const cx = (cols - 1) / 2,
    cy = (rows - 1) / 2;
  const joined = (x: number, y: number, side: number) => {
    const [dx, dy] = SIDES[side];
    if (x + dx < 0 || x + dx >= cols || y + dy < 0 || y + dy >= rows) return false;
    // Folding the grid onto one wedge gives every link the same answer as its mirror images.
    const a = Math.abs(2 * (x - cx) + dx),
      b = Math.abs(2 * (y - cy) + dy);
    return chance(seed, Math.min(a, b), Math.max(a, b)) < density;
  };
  /** Where the strand meets a side of a dot, and the handle that bends it toward the `other` side. */
  const port = (x: number, y: number, side: number, other: number) => {
    const [dx, dy] = SIDES[side],
      [ox, oy] = SIDES[other],
      cross = joined(x, y, side) ? 1 : 0,
      reach = cross ? 0.5 : 0.36;
    const px = x - cx + dx * reach,
      py = y - cy + dy * reach;
    const at = (a: number, b: number) => `${(a * UNIT).toFixed(1)} ${(b * UNIT).toFixed(1)}`;
    return [at(px, py), at(px + (ox - cross * dx) * 0.2, py + (oy - cross * dy) * 0.2)];
  };

  const dots = Array.from({ length: cols * rows }, (_, i) => [i % cols, Math.floor(i / cols)]);
  const distance = ([x, y]: number[]) => Math.hypot(x - cx, y - cy);
  dots.sort((a, b) => distance(a) - distance(b));
  const edge = Math.hypot(cx, cy) || 1;

  const seen = new Uint8Array(cols * rows * 4);
  const loops: Loop[] = [];
  for (const dot of dots)
    for (let quarter = 0; quarter < 4; quarter++) {
      let [x, y] = dot,
        from = quarter,
        turn = 1,
        steps = 0,
        d = "";
      const here = () => (y * cols + x) * 4 + (turn > 0 ? from : (from + 3) % 4);
      while (!seen[here()]) {
        seen[here()] = 1;
        const to = (from + turn + 4) % 4;
        const [start, bend] = port(x, y, from, to),
          [end, unbend] = port(x, y, to, from);
        d += `${d ? "" : `M${start}`}C${bend} ${unbend} ${end}`;
        steps++;
        if (joined(x, y, to)) {
          // Cross to the next dot, and go round it the other way.
          x += SIDES[to][0];
          y += SIDES[to][1];
          from = (to + 2) % 4;
          turn = -turn;
        } else from = to;
      }
      if (steps) loops.push({ d: `${d}Z`, steps, far: distance(dot) / edge });
    }
  return loops;
}

/** An odd count, so one dot sits in the middle, and wide enough to run past both edges. */
const across = (length: number, size: number) => Math.ceil(length / size / 2) * 2 + 1;
/** The largest odd count that stays inside. */
const within = (length: number, size: number) => Math.max(1, Math.floor((length / size + 1) / 2) * 2 - 1);

/** A symmetrical kolam that draws itself from the middle, line by line. Put it behind your content, or let it fill a box. */
export function KolamPattern({
  seed = 1,
  size = 40,
  density = 0.7,
  duration = 8,
  repeat = true,
  fit,
  paused,
  color,
  background,
  className,
}: {
  /** Any whole number. The same number always gives the same kolam. */
  seed?: number;
  /** Space between dots in px. */
  size?: number;
  /** How many neighbouring dots are joined, from 0 to 1. */
  density?: number;
  /** Seconds to draw one kolam. */
  duration?: number;
  /** Rests on the finished kolam, then draws the next one. */
  repeat?: boolean;
  /** Keeps the whole kolam inside the box, instead of running past its edges. */
  fit?: boolean;
  paused?: boolean;
  /** Any CSS color, for the lines and the dots. */
  color?: string;
  background?: string;
  className?: string;
}) {
  const svg = useRef<SVGSVGElement>(null);
  const lines = useRef<SVGGElement>(null);
  const running = useRef<Animation[]>([]);
  const still = useReducedMotion();
  const [box, setBox] = useState({ w: 0, h: 0 });
  const [visible, setVisible] = useState(false);
  const [turn, setTurn] = useState({ seed, count: 0 });
  // A new seed from outside starts the count again.
  const count = turn.seed === seed ? turn.count : 0;

  const cell = Math.max(16, size);
  const dotsIn = fit ? within : across;
  const cols = box.w && dotsIn(box.w, cell),
    rows = box.h && dotsIn(box.h, cell);
  // ponytail: one SVG path per loop. Move to canvas if small sizes on very large screens feel slow.
  const loops = useMemo(() => traceLoops(cols, rows, seed + count, density), [cols, rows, seed, count, density]);
  const dots = useMemo(() => {
    let d = "";
    for (let y = 0; y < rows; y++)
      for (let x = 0; x < cols; x++) d += `M${(x - (cols - 1) / 2) * UNIT} ${(y - (rows - 1) / 2) * UNIT}h0`;
    return d;
  }, [cols, rows]);

  useEffect(() => {
    const el = svg.current!;
    const resize = new ResizeObserver(() => setBox({ w: el.clientWidth, h: el.clientHeight }));
    resize.observe(el);
    const seen = new IntersectionObserver(([e]) => setVisible(e.isIntersecting));
    seen.observe(el);
    return () => {
      resize.disconnect();
      seen.disconnect();
    };
  }, []);

  const hold = useRef(paused);
  hold.current = paused;
  useLayoutEffect(() => {
    if (still || !loops.length) return;
    const drawing = Math.max(0.1, duration) * 1000;
    const total = drawing + (repeat ? REST + FADE : 0);
    const longest = Math.max(...loops.map((l) => l.steps));
    const list = [...lines.current!.children].map((path, i) => {
      // Long lines take longer, but not so much that the short ones flash past.
      const start = loops[i].far * 0.35 * drawing,
        end = start + 0.65 * drawing * Math.max(0.2, Math.sqrt(loops[i].steps / longest));
      // A dash slightly longer than the line, so its end always meets its start.
      const dash = { strokeDasharray: "1.02 3" };
      return path.animate(
        [
          { ...dash, strokeDashoffset: 1.03, opacity: 1, offset: 0 },
          { ...dash, strokeDashoffset: 1.03, opacity: 1, offset: start / total, easing: "ease-in-out" },
          { ...dash, strokeDashoffset: 0, opacity: 1, offset: Math.min(1, end / total) },
          ...(repeat ? [{ ...dash, strokeDashoffset: 0, opacity: 1, offset: (drawing + REST) / total }] : []),
          { ...dash, strokeDashoffset: 0, opacity: repeat ? 0 : 1, offset: 1 },
        ],
        { duration: total, fill: "both" },
      );
    });
    // Picking another pattern while paused shows it finished, not blank.
    if (hold.current) list.forEach((a) => (a.currentTime = drawing));
    if (repeat) list[0].onfinish = () => setTurn({ seed, count: count + 1 });
    running.current = list;
    return () => {
      running.current = [];
      list.forEach((a) => a.cancel());
    };
  }, [loops, duration, repeat, still, seed, count]);

  useLayoutEffect(() => {
    for (const a of running.current) {
      // Playing a finished animation would start it over.
      if (a.playState === "finished") continue;
      if (paused || !visible) a.pause();
      else if (a.playState === "paused") a.play();
    }
  }, [paused, visible, loops, duration, repeat, still, seed, count]);

  return (
    <svg
      ref={svg}
      aria-hidden
      className={cn("block h-64 w-full bg-[#9c3a2b] text-[#fff6e8] dark:bg-[#2b120d] dark:text-[#f3dcc6]", className)}
      style={{ color, backgroundColor: background }}
    >
      <g
        transform={`translate(${box.w / 2} ${box.h / 2}) scale(${cell / UNIT})`}
        fill="none"
        stroke="currentColor"
        strokeLinecap="round"
      >
        <path d={dots} strokeWidth={0.12 * UNIT} />
        <g ref={lines} strokeWidth={0.065 * UNIT}>
          {loops.map((loop, i) => (
            <path key={i} d={loop.d} pathLength={1} />
          ))}
        </g>
      </g>
    </svg>
  );
}

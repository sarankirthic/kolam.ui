import { useMemo, useState } from "react";
import { cn } from "@/lib/utils";

/* A kolam: one line drawn around a grid of dots. Joining two neighbouring dots makes the strands cross between them. */
export function randomEdges(n: number, seed: number, density = 0.72) {
  let s = seed * 9301 + 49297;
  const rand = () => (s = (s * 9301 + 49297) % 233280) / 233280;
  const edges = new Set<string>();
  for (let y = 0; y < n; y++)
    for (let x = 0; x < n; x++)
      for (const e of [`${x},${y},0`, `${x},${y},1`]) {
        if (!valid(e, n) || edges.has(e)) continue;
        const all = orbit(e, n);
        if (e === [...all].sort()[0] && rand() < density) all.forEach((k) => edges.add(k));
      }
  return edges;
}
const valid = (e: string, n: number) => {
  const [x, y, d] = e.split(",").map(Number);
  return d ? y < n - 1 : x < n - 1;
};
/** Every edge that matches this one under quarter turns and mirroring. */
export function orbit(e: string, n: number) {
  const out = new Set<string>();
  let [x, y, d] = e.split(",").map(Number);
  let a = [x, y],
    b = d ? [x, y + 1] : [x + 1, y];
  for (let m = 0; m < 2; m++) {
    for (let r = 0; r < 4; r++) {
      const lo = [Math.min(a[0], b[0]), Math.min(a[1], b[1])];
      out.add(`${lo[0]},${lo[1]},${a[0] === b[0] ? 1 : 0}`);
      a = [n - 1 - a[1], a[0]];
      b = [n - 1 - b[1], b[0]];
    }
    a = [n - 1 - a[0], a[1]];
    b = [n - 1 - b[0], b[1]];
  }
  return out;
}
const DIRS = [
  [1, 0],
  [0, 1],
  [-1, 0],
  [0, -1],
];
export function kolamPaths(edges: Set<string>, n: number, rows = n) {
  const out: { d: string; far: number }[] = [];
  const joined = (x: number, y: number, k: number) =>
    edges.has([`${x},${y},0`, `${x},${y},1`, `${x - 1},${y},0`, `${x},${y - 1},1`][k]);
  for (let y = 0; y < rows; y++)
    for (let x = 0; x < n; x++)
      for (let k = 0; k < 4; k++) {
        const end = (i: number, other: number) => {
          const [dx, dy] = DIRS[i],
            [ox, oy] = DIRS[other],
            j = joined(x, y, i),
            r = j ? 0.5 : 0.36,
            t = j ? 0.2 : 0.2;
          const p = [x + dx * r, y + dy * r];
          return [p, [p[0] + (ox - (j ? dx : 0)) * t, p[1] + (oy - (j ? dy : 0)) * t]];
        };
        const m = (k + 1) % 4,
          [p, c1] = end(k, m),
          [q, c2] = end(m, k),
          f = (v: number[]) => v.map((z) => z.toFixed(3)).join(" ");
        out.push({ d: `M${f(p)}C${f(c1)} ${f(c2)} ${f(q)}`, far: Math.hypot(x - (n - 1) / 2, y - (rows - 1) / 2) / n });
      }
  return out;
}
/** Artwork for demos, as an image address. */
export function kolamImage(seed: number, ink: string, ground: string, n = 5, w = 800, h = 600, fill = false) {
  const s = fill ? w / (n - 1) : Math.min(w, h) / (n + 0.6),
    d = kolamPaths(randomEdges(n, seed), n)
      .map((p) => p.d)
      .join("");
  let dots = "";
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) dots += `<circle cx="${x}" cy="${y}" r=".055"/>`;
  return (
    "data:image/svg+xml," +
    encodeURIComponent(
      `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}"><rect width="${w}" height="${h}" fill="${ground}"/><g transform="translate(${w / 2 - ((n - 1) / 2) * s} ${h / 2 - ((n - 1) / 2) * s}) scale(${s})"><path d="${d}" fill="none" stroke="${ink}" stroke-width=".07" stroke-linecap="round"/><g fill="${ink}">${dots}</g></g></svg>`,
    )
  );
}

export function KolamBoard({ n = 7, className }: { n?: number; className?: string }) {
  const [seed, setSeed] = useState(12);
  const [edges, setEdges] = useState(() => randomEdges(n, 12));
  const paths = useMemo(() => kolamPaths(edges, n), [edges, n]);
  const toggle = (e: string) =>
    setEdges((old) => {
      const next = new Set(old),
        on = old.has(e);
      orbit(e, n).forEach((k) => (on ? next.delete(k) : next.add(k)));
      return next;
    });
  const spots: string[] = [];
  for (let y = 0; y < n; y++)
    for (let x = 0; x < n; x++) for (const d of [0, 1]) if (valid(`${x},${y},${d}`, n)) spots.push(`${x},${y},${d}`);
  return (
    <div className={cn("grid justify-items-center gap-3", className)}>
      <svg
        viewBox={`-0.6 -0.6 ${n + 0.2} ${n + 0.2}`}
        className="w-full"
        role="img"
        aria-label="A symmetrical kolam pattern drawn around a grid of dots"
      >
        <g key={seed} fill="none" stroke="currentColor" strokeWidth=".058" strokeLinecap="round">
          {paths.map((p, i) => (
            <path
              key={i}
              d={p.d}
              pathLength={1}
              className="kolam-stroke"
              style={{ animationDelay: `${p.far * 500}ms` }}
            />
          ))}
        </g>
        {Array.from({ length: n * n }, (_, i) => (
          <circle key={i} cx={i % n} cy={Math.floor(i / n)} r=".055" fill="var(--highlight)" />
        ))}
        {spots.map((e) => {
          const [x, y, d] = e.split(",").map(Number);
          return (
            <circle
              key={e}
              cx={x + (d ? 0 : 0.5)}
              cy={y + (d ? 0.5 : 0)}
              r=".22"
              className="cursor-pointer fill-transparent hover:fill-highlight/40"
              onClick={() => toggle(e)}
            />
          );
        })}
      </svg>
      <p className="text-sm text-muted-foreground">
        Click between two dots to join or part them, or{" "}
        <button
          type="button"
          className="font-medium text-foreground underline underline-offset-4"
          onClick={() => {
            const s = seed + 1;
            setSeed(s);
            setEdges(randomEdges(n, s));
          }}
        >
          draw another
        </button>
      </p>
    </div>
  );
}

/** A narrow border pattern, like the ones drawn along a threshold. */
export function KolamStrip({ className }: { className?: string }) {
  const cols = 13,
    rows = 3;
  const paths = useMemo(() => {
    const edges = new Set<string>();
    for (let x = 0; x < cols; x++) {
      const fromEnd = Math.min(x, cols - 1 - x),
        linkEnd = Math.min(x, cols - 2 - x);
      for (let y = 0; y < rows - 1; y++) if (fromEnd % 2 === 0) edges.add(`${x},${y},1`);
      if (x < cols - 1) {
        edges.add(`${x},1,0`);
        if (linkEnd % 4 < 2) {
          edges.add(`${x},0,0`);
          edges.add(`${x},2,0`);
        }
      }
    }
    return kolamPaths(edges, cols, rows);
  }, []);
  return (
    <svg viewBox={`-0.6 -0.6 ${cols + 0.2} ${rows + 0.2}`} className={className} aria-hidden>
      <g fill="none" stroke="currentColor" strokeWidth=".07" strokeLinecap="round">
        {paths.map((p, i) => (
          <path
            key={i}
            d={p.d}
            pathLength={1}
            className="kolam-stroke"
            style={{ animationDelay: `${p.far * 700}ms` }}
          />
        ))}
      </g>
      {Array.from({ length: cols * rows }, (_, i) => (
        <circle key={i} cx={i % cols} cy={Math.floor(i / cols)} r=".07" fill="var(--highlight)" />
      ))}
    </svg>
  );
}

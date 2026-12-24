"use client";
import { useEffect, useId, useMemo, useRef } from "react";
import { TbDownload } from "react-icons/tb";
import { Button } from "@/components/ui/kolam/button";
import { play } from "@/lib/kolam/motion";
import { cn } from "@/lib/utils";

export type Track = { title: string; artist?: string; seconds: number };

const W = 320,
  EDGE = 22,
  LINE = 16;
const clock = (s: number) => `${Math.floor(s / 60)}:${String(Math.round(s) % 60).padStart(2, "0")}`;
/** Breaks text on spaces. Every letter is the same width here, so counting is enough. */
const wrap = (text: string, room: number) => {
  const lines: string[] = [""];
  for (const word of text.toUpperCase().split(/\s+/)) {
    const last = lines[lines.length - 1];
    if (last && last.length + 1 + word.length > room) lines.push(word.slice(0, room));
    else lines[lines.length - 1] = last ? `${last} ${word}` : word.slice(0, room);
  }
  return lines;
};
/** Bars that are always the same for the same text. For looks only: scanners can't read them. */
const bars = (text: string) => {
  let seed = [...text].reduce((a, c) => (a * 31 + c.charCodeAt(0)) % 2147483647, 7) || 7,
    x = 0;
  const out: [number, number][] = [];
  while (x < 200) {
    const w = 1 + ((seed = (seed * 16807) % 2147483647) % 3),
      gap = 1 + ((seed >> 5) % 3);
    out.push([x, w]);
    x += w + gap;
  }
  return out;
};

/**
 * Creases of crumpled paper: big and small folds, each a sheet of bent triangles lit from the top left.
 * Gives one path per shade, below 0 for shadow and above 0 for light. Always the same for the same height.
 */
const crumple = (height: number) => {
  let seed = 11;
  const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const shades = new Map<number, string>();
  const facet = (a: number[], b: number[], c: number[]) => {
    const [ux, uy, uz] = b.map((v, k) => v - a[k]),
      [vx, vy, vz] = c.map((v, k) => v - a[k]);
    const x = uy * vz - uz * vy,
      y = uz * vx - ux * vz,
      z = ux * vy - uy * vx;
    const light = (z * 0.79 - x * 0.35 - y * 0.5) / (Math.hypot(x, y, z) * Math.sign(z || 1)) - 0.79;
    const shade = Math.round(Math.max(-0.5, Math.min(0.5, light * (light < 0 ? 0.55 : 1.6))) * 50);
    if (shade)
      shades.set(shade, `${shades.get(shade) ?? ""}M${[a, b, c].map((p) => `${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join("L")}Z`);
  };
  for (const [size, depth] of [
    [74, 0.42],
    [29, 0.2],
  ]) {
    const cols = Math.ceil(W / size) + 2,
      rows = Math.ceil(height / size) + 2;
    const at = Array.from({ length: rows + 1 }, (_, j) =>
      Array.from({ length: cols + 1 }, (_, i) => [
        (i - 1 + (random() - 0.5) * 0.9) * size,
        (j - 1 + (random() - 0.5) * 0.9) * size,
        random() * size * depth,
      ]),
    );
    for (let j = 0; j < rows; j++)
      for (let i = 0; i < cols; i++) {
        const [a, b, c, d] = [at[j][i], at[j][i + 1], at[j + 1][i + 1], at[j + 1][i]];
        if (random() < 0.5) {
          facet(a, b, c);
          facet(a, c, d);
        } else {
          facet(a, b, d);
          facet(b, c, d);
        }
      }
  }
  return [...shades];
};

/** A listening list printed like a shop receipt. Pass in tracks from any music service. */
export function TrackReceipt({
  tracks,
  title = "Top tracks",
  period,
  name,
  date = new Date(),
  footer = "Thank you for listening",
  download,
  className,
}: {
  tracks: Track[];
  title?: string;
  /** Such as "Last month". */
  period?: string;
  name?: string;
  date?: Date;
  footer?: string;
  /** File name. Adds a button that saves a picture. */
  download?: string;
  className?: string;
}) {
  const svg = useRef<SVGSVGElement>(null);
  const id = useId();
  const day = date
    .toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long", year: "numeric" })
    .toUpperCase();
  const total = tracks.reduce((sum, t) => sum + t.seconds, 0);

  const { rows, height } = useMemo(() => {
    const rows: {
      y: number;
      no?: string;
      indent?: string;
      left?: string;
      mid?: string;
      right?: string;
      rule?: boolean;
      bold?: boolean;
      big?: boolean;
    }[] = [];
    let y = 58;
    const push = (row: Omit<(typeof rows)[number], "y">, step = LINE) => {
      rows.push({ y, ...row });
      y += step;
    };
    const rule = () => push({ rule: true }, 20);
    push({ mid: title.toUpperCase(), big: true }, 22);
    if (period) push({ mid: period.toUpperCase() }, 26);
    if (name) push({ left: `FOR ${name.toUpperCase()}` });
    push({ left: day }, 14);
    rule();
    push({ no: "NO", indent: "TRACK", right: "TIME" }, 14);
    rule();
    tracks.forEach((track, i) => {
      const text = wrap(track.artist ? `${track.title} - ${track.artist}` : track.title, 26);
      text.forEach((line, k) =>
        push(
          {
            no: k ? undefined : String(i + 1).padStart(2, "0"),
            indent: line,
            right: k ? undefined : clock(track.seconds),
          },
          k === text.length - 1 ? 21 : LINE,
        ),
      );
    });
    y -= 5;
    rule();
    push({ left: "TRACKS", right: String(tracks.length) });
    push({ left: "TOTAL TIME", right: clock(total), bold: true }, 14);
    rule();
    y += 8;
    push({ mid: footer.toUpperCase() }, 18);
    return { rows, height: y + 74 };
  }, [tracks, title, period, name, day, footer, total]);

  const creases = useMemo(() => crumple(height), [height]);

  // Prints downward from the top when the list changes.
  const list = JSON.stringify([title, period, tracks]);
  useEffect(() => {
    play(svg.current!, [{ clipPath: "inset(0 -30px 100% -30px)" }, { clipPath: "inset(0 -30px -40px -30px)" }], {
      duration: 520,
      easing: "cubic-bezier(.22,1,.36,1)",
    });
  }, [list]);

  // Torn along both ends.
  const teeth = 20,
    w = W / teeth;
  let paper = "M0 6";
  for (let i = 0; i < teeth; i++) paper += `L${(i + 0.5) * w} 0L${(i + 1) * w} 6`;
  paper += `V${height - 6}`;
  for (let i = teeth; i > 0; i--) paper += `L${(i - 0.5) * w} ${height}L${(i - 1) * w} ${height - 6}`;
  paper += "Z";

  const save = async () => {
    const copy = svg.current!.cloneNode(true) as SVGSVGElement;
    copy.setAttribute("xmlns", "http://www.w3.org/2000/svg");
    copy.setAttribute("width", String(W * 3));
    copy.setAttribute("height", String(height * 3));
    const source = URL.createObjectURL(new Blob([copy.outerHTML], { type: "image/svg+xml" })),
      image = new Image();
    image.src = source;
    await image.decode();
    const canvas = Object.assign(document.createElement("canvas"), { width: W * 3, height: height * 3 });
    canvas.getContext("2d")!.drawImage(image, 0, 0);
    URL.revokeObjectURL(source);
    canvas.toBlob((blob) => {
      const url = URL.createObjectURL(blob!);
      Object.assign(document.createElement("a"), { href: url, download: `${download}.png` }).click();
      window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    });
  };

  return (
    <div className={cn("inline-grid w-full max-w-80 justify-items-center gap-4", className)}>
      <svg
        ref={svg}
        role="img"
        aria-label={`${title}${period ? `, ${period}` : ""}. ${tracks.map((t, i) => `${i + 1}, ${t.title}${t.artist ? ` by ${t.artist}` : ""}, ${clock(t.seconds)}`).join(". ")}. Total ${clock(total)}.`}
        viewBox={`0 0 ${W} ${height}`}
        fontFamily="ui-monospace, 'SF Mono', Menlo, Consolas, monospace"
        fontSize="12"
        className="w-full drop-shadow-[0_12px_24px_rgb(0_0_0/.22)]"
      >
        <defs>
          <linearGradient id="receipt-paper" x1="0" x2="1" y1="0" y2="0.4">
            <stop offset="0" stopColor="#f1efe9" />
            <stop offset=".35" stopColor="#fdfcf9" />
            <stop offset=".7" stopColor="#f7f5f0" />
            <stop offset="1" stopColor="#ebe8e1" />
          </linearGradient>
          <clipPath id={`${id}-edge`}>
            <path d={paper} />
          </clipPath>
          <filter id={`${id}-soft`}>
            <feGaussianBlur stdDeviation="0.7" />
          </filter>
        </defs>
        <path d={paper} fill="url(#receipt-paper)" />
        <g clipPath={`url(#${id}-edge)`}>
          <g filter={`url(#${id}-soft)`}>
            {creases.map(([shade, d]) => (
              <path key={shade} d={d} fill={shade < 0 ? "#3a352b" : "#fff"} fillOpacity={Math.abs(shade) / 50} />
            ))}
          </g>
        </g>
        <g fill="#26241f">
          {rows.map((row, i) =>
            row.rule ? (
              <line
                key={i}
                x1={EDGE}
                x2={W - EDGE}
                y1={row.y - 3}
                y2={row.y - 3}
                stroke="#26241f"
                strokeDasharray="5 4"
              />
            ) : (
              <g key={i} fontWeight={row.bold || row.big ? 700 : 400}>
                {row.no && (
                  <text x={EDGE} y={row.y}>
                    {row.no}
                  </text>
                )}
                {row.indent && (
                  <text x={EDGE + 30} y={row.y}>
                    {row.indent}
                  </text>
                )}
                {row.left && (
                  <text x={EDGE} y={row.y}>
                    {row.left}
                  </text>
                )}
                {row.mid && (
                  <text
                    x={W / 2}
                    y={row.y}
                    textAnchor="middle"
                    fontSize={row.big ? 21 : 12}
                    letterSpacing={row.big ? 1.5 : 0}
                  >
                    {row.mid}
                  </text>
                )}
                {row.right && (
                  <text x={W - EDGE} y={row.y} textAnchor="end">
                    {row.right}
                  </text>
                )}
              </g>
            ),
          )}
          <g transform={`translate(${W / 2 - 100} ${height - 66})`}>
            {bars(list).map(([x, width]) => (
              <rect key={x} x={x} width={width} height="38" />
            ))}
          </g>
        </g>
      </svg>
      {download && (
        <Button variant="outline" size="sm" onClick={() => void save()}>
          <TbDownload />
          Save picture
        </Button>
      )}
    </div>
  );
}

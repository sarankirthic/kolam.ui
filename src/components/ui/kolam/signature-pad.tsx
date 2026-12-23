"use client";
import { type PointerEvent, useRef, useState } from "react";
import { TbPlayerPlay } from "react-icons/tb";
import { Button } from "@/components/ui/kolam/button";
import { cn } from "@/lib/utils";

/** Stores strokes as SVG paths, so the result stays sharp at any size. */
export function SignaturePad({ onChange, className }: { onChange?: (svg: string | null) => void; className?: string }) {
  const [strokes, setStrokes] = useState<string[]>([]);
  const [live, setLive] = useState<[number, number][]>([]);
  const [replay, setReplay] = useState(0);
  const svg = useRef<SVGSVGElement>(null);
  const toPath = (p: [number, number][]) => {
    if (p.length < 3) return `M${p[0]}L${p[p.length - 1].map((n) => n + 0.1)}`;
    let d = `M${p[0]}`;
    for (let i = 1; i < p.length - 1; i++)
      d += `Q${p[i]} ${(p[i][0] + p[i + 1][0]) / 2},${(p[i][1] + p[i + 1][1]) / 2}`;
    return d + `L${p[p.length - 1]}`;
  };
  const point = (e: PointerEvent): [number, number] => {
    const r = svg.current!.getBoundingClientRect();
    return [Math.round((e.clientX - r.left) * 10) / 10, Math.round((e.clientY - r.top) * 10) / 10];
  };
  const commit = (next: string[]) => {
    setReplay(0);
    setStrokes(next);
    const r = svg.current!.getBoundingClientRect();
    onChange?.(
      next.length
        ? `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${Math.round(r.width)} ${Math.round(r.height)}"><path d="${next.join("")}" fill="none" stroke="#13252c" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>`
        : null,
    );
  };
  return (
    <div className={cn("w-full overflow-hidden rounded-lg bg-card shadow-raised", className)}>
      <div className="relative">
        <svg
          ref={svg}
          role="img"
          aria-label={strokes.length ? "Your signature" : "Signature area, empty"}
          className="block h-40 w-full cursor-crosshair touch-none"
          onPointerDown={(e) => {
            e.currentTarget.setPointerCapture(e.pointerId);
            setLive([point(e)]);
          }}
          onPointerMove={(e) => {
            if (live.length) setLive([...live, point(e)]);
          }}
          onPointerUp={() => {
            if (live.length) commit([...strokes, toPath(live)]);
            setLive([]);
          }}
          onPointerCancel={() => setLive([])}
        >
          <line x1="24" x2="calc(100% - 24px)" y1="122" y2="122" stroke="var(--border)" />
          <g fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
            {strokes.map((d, i) => (
              <path
                key={`${replay}-${i}`}
                d={d}
                {...(replay
                  ? {
                      pathLength: 1,
                      strokeDasharray: "1 1",
                      className: "animate-draw",
                      style: { animationDelay: `${i * 260}ms`, animationDuration: ".35s" },
                    }
                  : {})}
              />
            ))}
            {live.length > 0 && <path d={toPath(live)} />}
          </g>
        </svg>
        {!strokes.length && !live.length && (
          <span className="pointer-events-none absolute inset-x-0 bottom-3 animate-fade text-center text-[13px] text-muted-foreground">
            Sign above the line
          </span>
        )}
      </div>
      <div className="flex justify-end gap-1 border-t border-border p-1.5">
        <Button
          variant="ghost"
          size="sm"
          disabled={!strokes.length}
          className="me-auto"
          onClick={() => setReplay(replay + 1)}
        >
          <TbPlayerPlay />
          Replay
        </Button>
        <Button variant="ghost" size="sm" disabled={!strokes.length} onClick={() => commit(strokes.slice(0, -1))}>
          Undo
        </Button>
        <Button variant="ghost" size="sm" disabled={!strokes.length} onClick={() => commit([])}>
          Clear
        </Button>
      </div>
    </div>
  );
}

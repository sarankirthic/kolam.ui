"use client";
import { useState } from "react";
import { Glide } from "@/lib/kolam/motion";
import { cn } from "@/lib/utils";

export type Place = { id: string; name: string; note?: string; lat: number; lng: number };
/** A light sketch map: places are positioned by latitude and longitude, with no map tiles or network calls. */
export function AgentMap({
  places,
  route,
  title,
  onSelect,
  className,
}: {
  places: Place[];
  route?: boolean;
  title: string;
  onSelect?: (p: Place) => void;
  className?: string;
}) {
  const [picked, setPicked] = useState(places[0]?.id);
  const W = 520,
    H = 320,
    pad = 56;
  const lat = places.map((p) => p.lat),
    lng = places.map((p) => p.lng);
  const mid = [(Math.min(...lng) + Math.max(...lng)) / 2, (Math.min(...lat) + Math.max(...lat)) / 2],
    shrink = Math.cos((mid[1] * Math.PI) / 180);
  const scale = Math.min(
    (W - pad * 2) / Math.max(1e-4, (Math.max(...lng) - Math.min(...lng)) * shrink),
    (H - pad * 2) / Math.max(1e-4, Math.max(...lat) - Math.min(...lat)),
  );
  const at = (p: Place): [number, number] => [
    W / 2 + (p.lng - mid[0]) * shrink * scale,
    H / 2 - (p.lat - mid[1]) * scale,
  ];
  const km = (a: Place, b: Place) => {
    const r = Math.PI / 180,
      h =
        Math.sin(((b.lat - a.lat) * r) / 2) ** 2 +
        Math.cos(a.lat * r) * Math.cos(b.lat * r) * Math.sin(((b.lng - a.lng) * r) / 2) ** 2;
    return 12742 * Math.asin(Math.sqrt(h));
  };
  const far = places.slice(1).reduce((s, p, i) => s + km(places[i], p), 0);
  const pick = (p: Place) => {
    setPicked(p.id);
    onSelect?.(p);
  };
  return (
    <section
      aria-label={title}
      className={cn("grid w-full overflow-hidden rounded-lg bg-card shadow-raised md:grid-cols-[1fr_15rem]", className)}
    >
      <svg
        viewBox={`0 0 ${W} ${H}`}
        role="group"
        aria-label={`Map of ${places.length} places`}
        className="block w-full bg-muted"
      >
        <defs>
          <pattern id="map-dots" width="20" height="20" patternUnits="userSpaceOnUse">
            <circle cx="10" cy="10" r="1.2" fill="var(--input)" />
          </pattern>
        </defs>
        <rect width={W} height={H} fill="url(#map-dots)" />
        {route && (
          <mask id="route-in" maskUnits="userSpaceOnUse" x="0" y="0" width={W} height={H}>
            <path
              d={`M${places.map((p) => at(p).join(",")).join("L")}`}
              fill="none"
              stroke="#fff"
              strokeWidth="12"
              pathLength={1}
              strokeDasharray="1 1"
              className="animate-draw"
              style={{ animationDuration: ".7s" }}
            />
          </mask>
        )}
        {route && (
          <path
            d={`M${places.map((p) => at(p).join(",")).join("L")}`}
            fill="none"
            stroke="var(--primary)"
            strokeWidth="2.5"
            strokeDasharray="1 7"
            strokeLinecap="round"
            mask="url(#route-in)"
          />
        )}
        {places.map((p, i) => {
          const [x, y] = at(p),
            on = p.id === picked;
          return (
            <g
              key={p.id}
              role="button"
              tabIndex={0}
              aria-label={p.name}
              aria-pressed={on}
              onClick={() => pick(p)}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  pick(p);
                }
              }}
              transform={`translate(${x} ${y})`}
              className="cursor-pointer"
            >
              <circle r="20" fill="transparent" />
              {on && <circle r="14" fill="var(--highlight)" className="animate-ping-soft" />}
              <g className="animate-pop">
                <circle
                  r={12}
                  style={{ scale: on ? 1.25 : 1 }}
                  className="transition-[scale,fill] duration-240 ease-spring"
                  fill={on ? "var(--highlight)" : "var(--primary)"}
                  stroke="var(--card)"
                  strokeWidth="3"
                />
                <text
                  textAnchor="middle"
                  y="4.5"
                  className={cn("text-[13px] font-bold", on ? "fill-[#2b2000]" : "fill-primary-foreground")}
                >
                  {i + 1}
                </text>
              </g>
              {on && (
                <text
                  textAnchor="middle"
                  y="33"
                  className="animate-fade fill-foreground text-[13px] font-semibold"
                  stroke="var(--muted)"
                  strokeWidth="4"
                  paintOrder="stroke"
                >
                  {p.name}
                </text>
              )}
            </g>
          );
        })}
      </svg>
      <div className="max-h-80 overflow-y-auto border-t border-border md:border-s md:border-t-0">
        <div className="px-4 pt-3 pb-2 text-sm">
          <h4 className="font-semibold">{title}</h4>
          {route && <p className="text-[13px] text-muted-foreground">{far.toFixed(1)} km in a straight line</p>}
        </div>
        <ol className="stagger relative isolate pb-2">
          <Glide to='[aria-pressed="true"]' className="bg-accent" />
          {places.map((p, i) => (
            <li key={p.id}>
              <button
                type="button"
                aria-pressed={picked === p.id}
                onClick={() => pick(p)}
                className={cn(
                  "flex w-full gap-3 px-4 py-2 text-start text-sm -outline-offset-2! transition-colors",
                  picked !== p.id && "hover:bg-muted",
                )}
              >
                <span className="w-3 text-muted-foreground tabular-nums">{i + 1}</span>
                <span>
                  <span className="font-medium">{p.name}</span>
                  {p.note && <span className="block text-[13px] text-muted-foreground">{p.note}</span>}
                </span>
              </button>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

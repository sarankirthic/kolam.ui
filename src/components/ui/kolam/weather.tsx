"use client";
import { type ReactNode, useState } from "react";
import { ToggleGroup } from "@/components/ui/kolam/toggle-group";
import { Roll } from "@/lib/kolam/motion";
import { cn } from "@/lib/utils";

export type Sky = "sun" | "cloud" | "rain" | "storm" | "fog" | "snow";
export type Forecast = {
  place: string;
  now: number;
  feels: number;
  sky: Sky;
  summary: string;
  hours: { time: string; temp: number; rain?: number; sky: Sky }[];
  days: { day: string; low: number; high: number; sky: Sky }[];
};
const drops = (n: number, d: string) =>
  Array.from({ length: n }, (_, i) => (
    <path
      key={i}
      d={d.replace("x", String(8 + i * 4))}
      className="animate-[rain_1.1s_linear_infinite]"
      style={{ animationDelay: `${i * -0.37}s` }}
    />
  ));
const cloud = "M17.5 15a4 4 0 0 0 .5-7.97A6 6 0 0 0 6.3 8.6 3.3 3.3 0 0 0 7 15z";
/* Drawn here so each part can move: rays turn, clouds drift, rain falls. */
const skyArt: Record<Sky, ReactNode> = {
  sun: (
    <g className="text-highlight">
      <circle cx="12" cy="12" r="4" />
      <path
        d="M12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.3 5.3l1.4 1.4M17.3 17.3l1.4 1.4M5.3 18.7l1.4-1.4M17.3 6.7l1.4-1.4"
        className="origin-center animate-[spin_14s_linear_infinite]"
      />
    </g>
  ),
  cloud: <path d={cloud} transform="translate(0 2)" className="animate-[float_5s_ease-in-out_infinite]" />,
  rain: (
    <>
      <path d={cloud} transform="translate(0 -1)" />
      <g className="text-(--chart-1)">{drops(3, "Mx 17v3")}</g>
    </>
  ),
  storm: (
    <>
      <path d={cloud} transform="translate(0 -1)" />
      <path d="m13 12-3 4.5h3.5L11 21" className="animate-[caret_2.3s_steps(3)_infinite] text-highlight" />
    </>
  ),
  fog: (
    <>
      <path d={cloud} transform="translate(0 -1)" />
      <path d="M6 18h12M8 21h8" className="animate-[float_4s_ease-in-out_infinite]" />
    </>
  ),
  snow: (
    <>
      <path d={cloud} transform="translate(0 -1)" />
      {drops(3, "Mx 18v.01")}
    </>
  ),
};
const skyIcon = Object.fromEntries(
  Object.entries(skyArt).map(([k, v]) => [
    k,
    <svg
      key={k}
      aria-hidden
      viewBox="0 0 24 24"
      className="size-[1.15em] overflow-visible"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {v}
    </svg>,
  ]),
) as Record<Sky, ReactNode>;
/** Temperatures come in as Celsius. */
export function Weather({ forecast: f, className }: { forecast: Forecast; className?: string }) {
  const [unit, setUnit] = useState(["C"]);
  const t = (c: number) => `${Math.round(unit[0] === "C" ? c : c * 1.8 + 32)}°`;
  const lo = Math.min(...f.days.map((d) => d.low)),
    hi = Math.max(...f.days.map((d) => d.high));
  return (
    <section
      aria-label={`Weather in ${f.place}`}
      className={cn("w-full max-w-md animate-rise rounded-xl bg-card p-6 shadow-raised text-sm", className)}
    >
      <div className="flex items-start justify-between">
        <div>
          <h4 className="font-semibold">{f.place}</h4>
          <p className="text-muted-foreground">{f.summary}</p>
        </div>
        <ToggleGroup
          label="Unit"
          options={[
            { value: "C", label: "°C" },
            { value: "F", label: "°F" },
          ]}
          value={unit}
          onValueChange={setUnit}
        />
      </div>
      <p className="my-3 flex items-center gap-3 text-6xl font-light tracking-tight">
        <Roll>{t(f.now)}</Roll>
        <span className="text-4xl text-muted-foreground">{skyIcon[f.sky]}</span>
        <span className="ms-auto text-sm font-normal tracking-normal whitespace-nowrap text-muted-foreground">
          Feels like <Roll>{t(f.feels)}</Roll>
        </span>
      </p>
      <ul className="stagger flex justify-between gap-3 overflow-x-auto border-y border-border py-3">
        {f.hours.map((h) => (
          <li key={h.time} className="grid justify-items-center gap-1">
            <span className="text-xs whitespace-nowrap text-muted-foreground">{h.time}</span>
            <span className="text-lg">{skyIcon[h.sky]}</span>
            <Roll>{t(h.temp)}</Roll>
            <span className="h-4 text-xs text-muted-foreground">{h.rain ? `${h.rain}%` : ""}</span>
          </li>
        ))}
      </ul>
      <ul className="stagger mt-2 grid">
        {f.days.map((d) => (
          <li key={d.day} className="flex h-8 items-center gap-3">
            <span className="w-12">{d.day}</span>
            <span className="text-base">{skyIcon[d.sky]}</span>
            <span className="w-9 text-end text-muted-foreground">
              <Roll>{t(d.low)}</Roll>
            </span>
            <span aria-hidden className="relative h-1.5 flex-1 rounded-full bg-muted">
              <span
                className="absolute inset-y-0 origin-left animate-[grow-x_.36s_var(--ease-spring)_backwards] rounded-full bg-highlight"
                style={{
                  left: `${((d.low - lo) / (hi - lo || 1)) * 100}%`,
                  right: `${100 - ((d.high - lo) / (hi - lo || 1)) * 100}%`,
                }}
              />
            </span>
            <span className="w-9">
              <Roll>{t(d.high)}</Roll>
            </span>
          </li>
        ))}
      </ul>
    </section>
  );
}

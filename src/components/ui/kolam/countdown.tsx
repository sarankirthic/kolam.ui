"use client";
import { type ReactNode, useEffect, useRef, useState } from "react";
import { Roll } from "@/lib/kolam/motion";
import { cn } from "@/lib/utils";

/** Days, hours, minutes and seconds until a moment. Shows its children once the time comes. */
export function Countdown({
  to,
  label,
  onDone,
  children,
  className,
}: {
  to: Date | number;
  label: string;
  onDone?: () => void;
  /** Takes the place of the numbers at zero. */
  children?: ReactNode;
  className?: string;
}) {
  const end = +to;
  const [now, setNow] = useState(() => Date.now());
  const done = useRef(onDone);
  done.current = onDone;
  useEffect(() => {
    let timer = 0;
    const tick = () => {
      const t = Date.now();
      setNow(t);
      if (t >= end) done.current?.();
      // Wake just after the next whole second, so the display never skips one.
      else timer = window.setTimeout(tick, ((end - t) % 1000) + 5 || 1000);
    };
    if (Date.now() < end) tick();
    else setNow(Date.now());
    return () => window.clearTimeout(timer);
  }, [end]);
  const left = Math.max(0, Math.ceil((end - now) / 1000));
  if (!left && children) return <div className={cn("animate-pop", className)}>{children}</div>;
  const parts: [number, string][] = [
    [Math.floor(left / 86400), "day"],
    [Math.floor(left / 3600) % 24, "hour"],
    [Math.floor(left / 60) % 60, "minute"],
    [left % 60, "second"],
  ];
  const words = (list: [number, string][]) => list.map(([n, unit]) => `${n} ${unit}${n === 1 ? "" : "s"}`).join(", ");
  return (
    <div role="timer" aria-label={`${label}: ${words(parts.slice(0, 3))} left`} className={cn("inline-flex gap-2.5", className)}>
      {parts.map(([n, unit]) => (
        <span key={unit} aria-hidden className="grid w-18 justify-items-center rounded-lg bg-card py-3 shadow-raised">
          <Roll className="text-3xl font-semibold tracking-tight tabular-nums">{String(n).padStart(2, "0")}</Roll>
          <span className="text-xs text-muted-foreground">
            {unit}
            {n === 1 ? "" : "s"}
          </span>
        </span>
      ))}
    </div>
  );
}

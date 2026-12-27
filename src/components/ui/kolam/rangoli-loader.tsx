"use client";
import { useEffect, useRef } from "react";
import { cn } from "@/lib/utils";
import { motionOff } from "@/lib/kolam/motion";

/** A small kolam around nine dots, made of one unbroken line. */
const LINE =
  "M-50-100C-70-80-80-64-100-64C-120-64-136-80-136-100C-136-120-120-136-100-136C-80-136-70-120-50-100C-30-80-20-70 0-50C20-30 30-20 50 0C70 20 80 36 100 36C120 36 136 20 136 0C136-20 120-36 100-36C80-36 70-20 50 0C30 20 20 30 0 50C-20 70-30 80-50 100C-70 120-80 136-100 136C-120 136-136 120-136 100C-136 80-120 64-100 64C-80 64-70 80-50 100C-30 120-20 136 0 136C20 136 30 120 50 100C70 80 80 64 100 64C120 64 136 80 136 100C136 120 120 136 100 136C80 136 70 120 50 100C30 80 20 70 0 50C-20 30-30 20-50 0C-70-20-80-36-100-36C-120-36-136-20-136 0C-136 20-120 36-100 36C-80 36-70 20-50 0C-30-20-20-30 0-50C20-70 30-80 50-100C70-120 80-136 100-136C120-136 136-120 136-100C136-80 120-64 100-64C80-64 70-80 50-100C30-120 20-136 0-136C-20-136-30-120-50-100Z";

/** A loading sign that draws a small kolam, then lets it run off the end. */
export function RangoliLoader({
  size = 72,
  duration = 3.2,
  label = "Loading",
  className,
}: {
  size?: number;
  /** Seconds for one round. */
  duration?: number;
  label?: string;
  /** Set the color with a text color. */
  className?: string;
}) {
  const line = useRef<SVGPathElement>(null);
  useEffect(() => {
    if (motionOff()) return;
    const dash = { strokeDasharray: "1.02 3" };
    const run = line.current!.animate(
      [
        { ...dash, strokeDashoffset: 1.03, easing: "ease-in-out" },
        { ...dash, strokeDashoffset: 0, offset: 0.55 },
        { ...dash, strokeDashoffset: 0, offset: 0.65, easing: "ease-in-out" },
        { ...dash, strokeDashoffset: -1.03 },
      ],
      { duration: Math.max(0.3, duration) * 1000, iterations: Infinity },
    );
    return () => run.cancel();
  }, [duration]);
  return (
    <span role="status" className={cn("inline-flex", className)}>
      <svg aria-hidden viewBox="-145 -145 290 290" width={size} height={size} fill="none" stroke="currentColor" strokeLinecap="round">
        <path d="M-100-100h0M0-100h0M100-100h0M-100 0h0M0 0h0M100 0h0M-100 100h0M0 100h0M100 100h0" strokeWidth="16" opacity=".45" />
        <path ref={line} d={LINE} pathLength={1} strokeWidth="9" strokeLinejoin="round" />
      </svg>
      <span className="sr-only">{label}</span>
    </span>
  );
}

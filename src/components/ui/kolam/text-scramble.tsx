"use client";
import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";
import { useReducedMotion } from "@/lib/kolam/utils";

/** Text that settles out of random letters, from the start to the end. Runs again when the text changes. */
export function TextScramble({
  text,
  duration = 900,
  letters = "abcdefghijklmnopqrstuvwxyz#%&*+=?",
  onHover,
  className,
}: {
  text: string;
  /** In milliseconds. */
  duration?: number;
  /** The characters it picks from while it settles. */
  letters?: string;
  /** Also runs when pointed at. */
  onHover?: boolean;
  className?: string;
}) {
  const still = useReducedMotion();
  const [shown, setShown] = useState(text);
  const frame = useRef(0);
  const run = () => {
    cancelAnimationFrame(frame.current);
    if (still) {
      setShown(text);
      return;
    }
    const from = performance.now(),
      goal = [...text],
      pool = [...letters];
    let last = 0;
    const step = (now: number) => {
      const part = (now - from) / duration;
      if (part >= 1) {
        setShown(text);
        return;
      }
      frame.current = requestAnimationFrame(step);
      if (now - last < 40) return;
      last = now;
      const settled = Math.floor(part * goal.length);
      setShown(goal.map((c, i) => (i < settled || !c.trim() ? c : pool[Math.floor(Math.random() * pool.length)])).join(""));
    };
    frame.current = requestAnimationFrame(step);
  };
  useEffect(() => {
    run();
    return () => cancelAnimationFrame(frame.current);
  }, [text, still, duration, letters]);
  return (
    <span onPointerEnter={onHover ? run : undefined} className={cn("relative inline-block", className)}>
      {/* The real text holds the space, so nothing around it moves while the letters change. */}
      <span className="opacity-0">{text}</span>
      <span aria-hidden className="absolute inset-0 overflow-hidden">
        {shown}
      </span>
    </span>
  );
}

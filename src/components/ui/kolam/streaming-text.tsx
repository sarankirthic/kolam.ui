"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import { cn } from "@/lib/utils";
import { useReducedMotion } from "@/lib/kolam/utils";

/** Reveals text as if it were arriving. Append to `text` while a real stream runs and it keeps up. */
export function StreamingText({
  text,
  speed = 60,
  onDone,
  className,
}: {
  text: string;
  speed?: number;
  onDone?: () => void;
  className?: string;
}) {
  const [shown, setShown] = useState(0);
  const reduced = useReducedMotion();
  const done = useRef(onDone);
  done.current = onDone;
  const words = useMemo(() => text.split(/(?<=\s)/), [text]);
  const all = reduced || shown >= words.length;
  useEffect(() => {
    if (all) {
      done.current?.();
      return;
    }
    const t = window.setTimeout(() => setShown((n) => n + 1), (1000 / (speed / 4)) * (0.6 + Math.random() * 0.8));
    return () => window.clearTimeout(t);
  }, [shown, all, speed]);
  return (
    <span className={cn("whitespace-pre-wrap", className)}>
      <span className="sr-only">{text}</span>
      <span aria-hidden>
        {(reduced ? words : words.slice(0, shown)).map((w, i) => (
          <span key={i} className="animate-[word_.23s_ease-out]">
            {w}
          </span>
        ))}
        {!all && (
          <span className="ms-0.5 inline-block h-[1em] w-[3px] translate-y-0.5 animate-caret rounded bg-primary" />
        )}
      </span>
    </span>
  );
}

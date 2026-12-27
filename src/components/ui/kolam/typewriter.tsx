"use client";
import { useEffect, useState } from "react";
import { cn } from "@/lib/utils";
import { useReducedMotion } from "@/lib/kolam/utils";

/** Types a phrase, waits, deletes it and types the next one. */
export function Typewriter({
  phrases,
  speed = 55,
  hold = 1600,
  loop = true,
  className,
}: {
  phrases: string[];
  /** Milliseconds for each letter. Deleting is twice as fast. */
  speed?: number;
  /** How long a finished phrase stays, in milliseconds. */
  hold?: number;
  loop?: boolean;
  className?: string;
}) {
  const still = useReducedMotion();
  const [at, setAt] = useState({ phrase: 0, letters: 0, back: false });
  const letters = [...(phrases[at.phrase % phrases.length] ?? "")];
  const full = at.letters >= letters.length;
  const last = !loop && at.phrase === phrases.length - 1;
  useEffect(() => {
    if (still || phrases.length === 0 || (full && !at.back && (last || phrases.length === 1))) return;
    const next = at.back
      ? at.letters > 0
        ? { ...at, letters: at.letters - 1 }
        : { phrase: (at.phrase + 1) % phrases.length, letters: 0, back: false }
      : full
        ? { ...at, back: true }
        : { ...at, letters: at.letters + 1 };
    const t = window.setTimeout(() => setAt(next), full && !at.back ? hold : at.back ? speed / 2 : speed);
    return () => window.clearTimeout(t);
  }, [at, full, last, phrases.length, speed, hold, still]);
  return (
    <span className={className}>
      <span className="sr-only">{phrases.join(", ")}</span>
      <span aria-hidden>
        {still ? phrases[0] : letters.slice(0, at.letters).join("")}
        <span className={cn("ms-[.06em] inline-block h-[1em] w-[.07em] translate-y-[.14em] bg-current", full && "animate-caret")} />
      </span>
    </span>
  );
}

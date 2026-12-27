"use client";
import { useEffect, useRef, useState } from "react";
import { play } from "@/lib/kolam/motion";
import { cn } from "@/lib/utils";
import { useReducedMotion } from "@/lib/kolam/utils";

const DRUM = " ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789:.-/₹%";

/** One letter. It steps through the drum in order, the way the real boards do, until it reaches its target. */
function Flap({ to, delay }: { to: string; delay: number }) {
  const still = useReducedMotion();
  const [at, setAt] = useState(" ");
  const face = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    if (at === to) return;
    // Letters that are not on the drum appear at once.
    const goal = DRUM.indexOf(to);
    if (still || goal < 0) {
      setAt(to);
      return;
    }
    const from = Math.max(0, DRUM.indexOf(at));
    const left = (goal - from + DRUM.length) % DRUM.length;
    const t = window.setTimeout(
      () => {
        // Skips ahead when far away, so no letter takes longer than about a second.
        setAt(DRUM[(from + Math.max(1, Math.floor(left / 9))) % DRUM.length]);
        play(face.current, [{ transform: "rotateX(-70deg)" }, { transform: "rotateX(0)" }], { duration: 60, easing: "ease-out" });
      },
      at === " " ? delay : 48,
    );
    return () => window.clearTimeout(t);
  }, [at, to, still, delay]);
  return (
    <span className="relative grid h-[1.5em] w-[1.05em] place-items-center overflow-hidden rounded-[.16em] bg-[#242424] text-[#f6f3ea] shadow-[inset_0_1px_0_rgb(255_255_255/.12)] [perspective:4em]">
      <span ref={face}>{at}</span>
      <span className="absolute inset-x-0 top-1/2 h-px bg-black/70" />
    </span>
  );
}

/** A departure board. Change the text and each letter flips round to its new place. */
export function SplitFlap({
  text,
  length,
  className,
}: {
  text: string;
  /** Number of letters on the board. Shorter text is padded and longer text is cut. */
  length?: number;
  className?: string;
}) {
  const letters = [...text.toUpperCase()];
  const size = length ?? letters.length;
  return (
    <span className={cn("inline-flex font-mono text-3xl font-medium", className)}>
      <span className="sr-only">{text}</span>
      <span aria-hidden className="inline-flex gap-[.09em]">
        {Array.from({ length: size }, (_, i) => (
          <Flap key={i} to={letters[i] ?? " "} delay={i * 30} />
        ))}
      </span>
    </span>
  );
}

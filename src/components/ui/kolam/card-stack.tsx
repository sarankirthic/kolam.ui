"use client";
import { type ReactNode, useRef, useState } from "react";
import { play } from "@/lib/kolam/motion";
import { cn } from "@/lib/utils";

/** A pile of cards. Swipe the top one either way, or press the arrow keys, to move on. */
export function CardStack({
  cards,
  onSwipe,
  label,
  children,
  className,
}: {
  cards: { id: string; label: string; content: ReactNode }[];
  onSwipe?: (id: string, way: "left" | "right") => void;
  label: string;
  /** Shown when the pile runs out. Without it, the pile starts again. */
  children?: ReactNode;
  className?: string;
}) {
  const [at, setAt] = useState(0);
  const [x, setX] = useState(0);
  const start = useRef<number | null>(null);
  const top = useRef<HTMLDivElement>(null);
  const busy = useRef(false);
  const left = children ? cards.length - at : cards.length;
  const pile = Array.from({ length: Math.min(3, Math.max(0, left)) }, (_, i) => cards[(at + i) % cards.length]);
  const send = (way: "left" | "right") => {
    if (busy.current || !pile.length) return;
    busy.current = true;
    const card = pile[0],
      to = way === "right" ? 1 : -1;
    const done = () => {
      busy.current = false;
      setX(0);
      setAt((n) => (children ? n + 1 : (n + 1) % cards.length));
      onSwipe?.(card.id, way);
    };
    const a = play(top.current, [{ translate: `${x}px 0`, rotate: `${x / 24}deg`, opacity: 1 }, { translate: `${to * 420}px 0`, rotate: `${to * 14}deg`, opacity: 0 }], {
      duration: 220,
      easing: "ease-in",
      fill: "forwards",
    });
    if (a) a.onfinish = done;
    else done();
  };
  const release = () => {
    if (start.current === null) return;
    start.current = null;
    if (Math.abs(x) > 90) send(x > 0 ? "right" : "left");
    else {
      play(top.current, [{ translate: `${x}px 0`, rotate: `${x / 24}deg` }, { translate: "0 0", rotate: "0deg" }]);
      setX(0);
    }
  };
  if (!pile.length) return <div className={cn("animate-pop", className)}>{children}</div>;
  return (
    <div
      role="group"
      aria-roledescription="card pile"
      aria-label={`${label}. Use the left and right arrows.`}
      tabIndex={0}
      onKeyDown={(e) => {
        const way = ({ ArrowLeft: "left", ArrowRight: "right" } as const)[e.key as "ArrowLeft"];
        if (!way) return;
        e.preventDefault();
        send(way);
      }}
      className={cn("relative h-80 w-full max-w-xs rounded-xl", className)}
    >
      <span role="status" className="sr-only">
        {pile[0].label}
      </span>
      {pile
        .map((card, i) => (
          <div
            // The position is part of the key for the bottom card only when the same card is shown twice.
            key={pile.findIndex((p) => p.id === card.id) === i ? card.id : `${card.id}${i}`}
            ref={i ? undefined : top}
            inert={i > 0}
            onPointerDown={(e) => {
              if (i || e.button || busy.current) return;
              start.current = e.clientX;
              e.currentTarget.setPointerCapture(e.pointerId);
            }}
            onPointerMove={(e) => start.current !== null && setX(e.clientX - start.current)}
            onPointerUp={release}
            onPointerCancel={release}
            className={cn("absolute inset-0 touch-pan-y overflow-hidden rounded-xl bg-card shadow-raised select-none", !i ? "cursor-grab active:cursor-grabbing" : "transition-[translate,scale] duration-280 ease-glide")}
            style={i ? { translate: `0 ${i * 12}px`, scale: String(1 - i * 0.05) } : { translate: `${x}px 0`, rotate: `${x / 24}deg` }}
          >
            {card.content}
          </div>
        ))
        .reverse()}
    </div>
  );
}

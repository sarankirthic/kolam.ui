"use client";
import { useEffect, useRef, useState } from "react";
import { TbArrowRight, TbCheck } from "react-icons/tb";
import { Spinner } from "@/components/ui/kolam/spinner";
import { play } from "@/lib/kolam/motion";
import { cn } from "@/lib/utils";
import { clamp } from "@/lib/kolam/utils";

/** Slide all the way across to confirm. For payments and other things that are hard to undo. */
export function SlideButton({
  children,
  done = "Done",
  onConfirm,
  disabled,
  className,
}: {
  /** What sliding will do, such as "Slide to pay ₹1,249". */
  children: string;
  /** Shown once it has worked. */
  done?: string;
  /** May be async. If it throws, the handle slides back so it can be tried again. */
  onConfirm: () => void | Promise<void>;
  disabled?: boolean;
  className?: string;
}) {
  const track = useRef<HTMLDivElement>(null);
  const knob = useRef<HTMLButtonElement>(null);
  const start = useRef(0);
  const alive = useRef(true);
  const [x, setX] = useState(0);
  const [state, setState] = useState<"idle" | "busy" | "done">("idle");
  useEffect(() => {
    alive.current = true;
    return () => {
      alive.current = false;
    };
  }, []);
  const room = () => track.current!.clientWidth - knob.current!.offsetWidth - 8;
  const back = (from: number) => {
    setX(0);
    play(knob.current, [{ translate: `${from}px 0` }, { translate: "0 0" }], { duration: 280 });
  };
  const confirm = async () => {
    if (state !== "idle" || disabled) return;
    const end = room();
    setX(end);
    setState("busy");
    try {
      await onConfirm();
      if (alive.current) setState("done");
    } catch {
      if (!alive.current) return;
      setState("idle");
      back(end);
    }
  };
  const let_go = () => {
    if (state !== "idle" || !x) return;
    if (x >= room() * 0.94) void confirm();
    else back(x);
  };
  return (
    <div
      ref={track}
      dir="ltr"
      className={cn("relative h-14 w-full max-w-sm overflow-hidden rounded-full bg-field p-1 shadow-[inset_0_1px_2px_rgb(0_0_0/.08)]", disabled && "opacity-50", className)}
    >
      <span aria-hidden className={cn("absolute inset-y-0 left-0 rounded-full transition-colors", state === "done" ? "bg-success/20" : "bg-primary/10")} style={{ width: x + 56 }} />
      <span
        role="status"
        className={cn("pointer-events-none absolute inset-0 grid place-items-center ps-12 pe-6 text-sm font-medium", state === "idle" && "text-shimmer", state !== "idle" && "ps-6 pe-12")}
        style={{ opacity: state === "idle" ? 1 - x / 160 : 1 }}
      >
        {state === "done" ? done : state === "busy" ? "One moment" : children}
      </span>
      <button
        ref={knob}
        type="button"
        aria-label={children}
        disabled={disabled || state !== "idle"}
        // Pointers have to slide. Enter, Space and assistive tech send a click with no pointer, which confirms.
        onClick={(e) => e.detail === 0 && void confirm()}
        onPointerDown={(e) => {
          e.currentTarget.setPointerCapture(e.pointerId);
          start.current = e.clientX - x;
        }}
        onPointerMove={(e) => e.currentTarget.hasPointerCapture(e.pointerId) && state === "idle" && setX(clamp(e.clientX - start.current, 0, room()))}
        onPointerUp={let_go}
        onPointerCancel={() => back(x)}
        style={{ translate: `${x}px 0` }}
        className={cn(
          "relative grid size-12 cursor-grab touch-none place-items-center rounded-full text-lg text-primary-foreground transition-colors duration-200 active:cursor-grabbing",
          state === "done" ? "bg-success text-white dark:text-[#1a1a1a]" : "bg-primary",
        )}
      >
        {state === "busy" ? <Spinner size={18} /> : state === "done" ? <TbCheck className="animate-pop" /> : <TbArrowRight />}
      </button>
    </div>
  );
}

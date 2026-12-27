"use client";
import { useEffect, useRef, useState } from "react";
import { TbBackspace } from "react-icons/tb";
import { play } from "@/lib/kolam/motion";
import { cn } from "@/lib/utils";

/** A number pad for a short code. Return false from `onComplete` to shake and start again. */
export function PasscodePad({
  length = 4,
  onComplete,
  label = "Enter your code",
  error = "That code is wrong. Try again.",
  className,
}: {
  length?: number;
  /** May be async, for a check on your server. */
  onComplete: (code: string) => boolean | void | Promise<boolean | void>;
  label?: string;
  error?: string;
  className?: string;
}) {
  const [code, setCode] = useState("");
  const [state, setState] = useState<"idle" | "busy" | "wrong" | "right">("idle");
  const dots = useRef<HTMLDivElement>(null);
  const alive = useRef(true);
  useEffect(() => {
    alive.current = true;
    return () => {
      alive.current = false;
    };
  }, []);
  const locked = state === "busy" || state === "right";
  const press = async (key: string) => {
    if (locked) return;
    if (key === "back") {
      setCode(code.slice(0, -1));
      return;
    }
    const next = (state === "wrong" ? "" : code) + key;
    setCode(next);
    setState("idle");
    if (next.length < length) return;
    setState("busy");
    let good: boolean | void = false;
    try {
      good = await onComplete(next);
    } catch {
      // A failed check counts as a wrong code, so the pad never stays locked.
    }
    if (!alive.current) return;
    if (good === false) {
      play(dots.current, [{ translate: "0" }, { translate: "-6px" }, { translate: "5px" }, { translate: "-3px" }, { translate: "0" }], { duration: 300 });
      setCode("");
      setState("wrong");
    } else setState("right");
  };
  return (
    <div
      role="group"
      aria-label={label}
      onKeyDown={(e) => {
        if (/^\d$/.test(e.key)) void press(e.key);
        else if (e.key === "Backspace") void press("back");
      }}
      className={cn("grid w-64 justify-items-center gap-5", className)}
    >
      <div className="grid justify-items-center gap-3 text-center">
        <p className="font-medium">{label}</p>
        <div ref={dots} role="img" aria-label={`${code.length} of ${length} digits entered`} className="flex gap-3.5">
          {Array.from({ length }, (_, i) => (
            <span
              key={i}
              className={cn(
                "size-3.5 rounded-full transition-[background-color,scale] duration-200 ease-spring",
                i < code.length ? (state === "right" ? "bg-success" : "scale-110 bg-primary") : "bg-input/70",
                state === "busy" && "animate-pulse",
              )}
            />
          ))}
        </div>
        <p role="status" className={cn("min-h-5 text-[13px]", state === "wrong" ? "text-destructive" : "text-success")}>
          {state === "wrong" ? error : state === "right" ? "Unlocked" : ""}
        </p>
      </div>
      <div className="grid grid-cols-3 gap-3">
        {["1", "2", "3", "4", "5", "6", "7", "8", "9", "", "0", "back"].map((k, i) =>
          k ? (
            <button
              key={i}
              type="button"
              aria-label={k === "back" ? "Delete the last digit" : k}
              aria-disabled={locked || undefined}
              onClick={() => void press(k)}
              className={cn(
                "grid size-16 touch-manipulation place-items-center rounded-full text-2xl font-medium transition-[background-color,scale] duration-200 ease-spring select-none active:scale-94 active:duration-75",
                k === "back" ? "text-muted-foreground hover:bg-muted" : "bg-secondary hover:bg-accent",
              )}
            >
              {k === "back" ? <TbBackspace /> : k}
            </button>
          ) : (
            <span key={i} />
          ),
        )}
      </div>
    </div>
  );
}

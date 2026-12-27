"use client";
import { type ReactNode, useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";

/** Press and hold to confirm. Letting go early cancels. Works with Space and Enter too. */
export function HoldButton({
  children,
  onConfirm,
  duration = 1200,
  hint = "Keep holding",
  tone = "destructive",
  disabled,
  className,
}: {
  children: ReactNode;
  onConfirm: () => void;
  /** How long to hold, in milliseconds. */
  duration?: number;
  /** Replaces the label while it is held. */
  hint?: string;
  tone?: "destructive" | "primary";
  disabled?: boolean;
  className?: string;
}) {
  const [held, setHeld] = useState(false);
  const [tapped, setTapped] = useState(false);
  const timer = useRef(0);
  const tip = useRef(0);
  useEffect(
    () => () => {
      window.clearTimeout(timer.current);
      window.clearTimeout(tip.current);
    },
    [],
  );
  const start = () => {
    if (disabled || held) return;
    setTapped(false);
    setHeld(true);
    timer.current = window.setTimeout(() => {
      setHeld(false);
      onConfirm();
    }, duration);
  };
  const stop = () => {
    if (!held) return;
    window.clearTimeout(timer.current);
    setHeld(false);
    // Someone who only tapped needs to know what to do instead.
    setTapped(true);
    window.clearTimeout(tip.current);
    tip.current = window.setTimeout(() => setTapped(false), 1600);
  };
  const base = tone === "destructive" ? "text-destructive" : "text-foreground";
  return (
    <button
      type="button"
      disabled={disabled}
      aria-description={`Press and hold for ${duration / 1000} seconds`}
      onPointerDown={(e) => {
        if (e.button) return;
        e.currentTarget.setPointerCapture(e.pointerId);
        start();
      }}
      onPointerUp={stop}
      onPointerCancel={stop}
      onBlur={stop}
      onContextMenu={(e) => e.preventDefault()}
      onKeyDown={(e) => {
        if (e.key !== " " && e.key !== "Enter") return;
        e.preventDefault();
        if (!e.repeat) start();
      }}
      onKeyUp={(e) => (e.key === " " || e.key === "Enter") && stop()}
      className={cn(
        "relative isolate inline-flex h-11 touch-none items-center justify-center overflow-hidden rounded-md bg-card px-5 text-sm font-medium whitespace-nowrap shadow-raised transition-[scale,opacity] duration-200 ease-spring select-none disabled:opacity-50 [-webkit-touch-callout:none]",
        base,
        held && "scale-97",
        className,
      )}
    >
      <span
        aria-hidden
        className={cn("absolute inset-0 -z-1 origin-left rtl:origin-right", tone === "destructive" ? "bg-destructive/20" : "bg-primary/15")}
        style={{ scale: held ? "1 1" : "0 1", transition: held ? `scale ${duration}ms linear` : "scale .2s ease-out" }}
      />
      {/* All three labels share one place, so the button keeps its width. */}
      <span className="grid items-center justify-items-center *:col-start-1 *:row-start-1 *:inline-flex *:items-center *:gap-2 *:transition-opacity">
        <span className={cn((held || tapped) && "opacity-0")}>{children}</span>
        <span aria-hidden className={cn(!held && "opacity-0")}>
          {hint}
        </span>
        <span aria-hidden={!tapped} className={cn(!tapped && "opacity-0")}>
          Press and hold
        </span>
      </span>
    </button>
  );
}

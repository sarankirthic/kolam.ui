"use client";
import { useEffect, useState } from "react";
import { cn } from "@/lib/utils";

/** Lights up while the real key is held. "mod" shows as ⌘ on Apple devices and Ctrl elsewhere. */
export function Kbd({ keys, className }: { keys: string[]; className?: string }) {
  const apple = typeof navigator !== "undefined" && /Mac|iPhone|iPad/.test(navigator.platform);
  const [down, setDown] = useState<string[]>([]);
  const real = (k: string) =>
    ({
      mod: apple ? "meta" : "control",
      up: "arrowup",
      down: "arrowdown",
      left: "arrowleft",
      right: "arrowright",
      esc: "escape",
    })[k] ?? k;
  const mine = keys.map((k) => real(k.toLowerCase())).join(" ");
  useEffect(() => {
    const set = () => setDown((d) => (d.length ? [] : d));
    const wanted = mine.split(" ");
    const press = (e: globalThis.KeyboardEvent) => {
      const k = e.key.toLowerCase();
      if (!e.repeat && wanted.includes(k)) setDown((d) => [...new Set([...d, k])]);
    };
    const lift = (e: globalThis.KeyboardEvent) =>
      setDown((d) => (!d.length ? d : e.key === "Meta" ? [] : d.filter((k) => k !== e.key.toLowerCase())));
    window.addEventListener("keydown", press);
    window.addEventListener("keyup", lift);
    window.addEventListener("blur", set);
    return () => {
      window.removeEventListener("keydown", press);
      window.removeEventListener("keyup", lift);
      window.removeEventListener("blur", set);
    };
  }, [mine]);
  const names: Record<string, string> = {
    mod: apple ? "⌘" : "Ctrl",
    alt: apple ? "⌥" : "Alt",
    shift: "⇧",
    enter: "↵",
    up: "↑",
    down: "↓",
    left: "←",
    right: "→",
  };
  return (
    <span className={cn("inline-flex items-center gap-1", className)}>
      {keys.map((k) => (
        <kbd
          key={k}
          data-down={down.includes(real(k.toLowerCase())) || undefined}
          className="inline-grid h-5.5 min-w-5.5 place-items-center rounded-xs bg-card px-1.5 font-sans text-xs font-medium text-muted-foreground shadow-[0_0_0_1px_var(--border),0_2px_0_var(--border)] transition-[translate,box-shadow,background-color,color] duration-150 data-down:translate-y-0.5 data-down:bg-primary data-down:text-primary-foreground data-down:shadow-[0_0_0_1px_var(--primary)]"
        >
          {names[k.toLowerCase()] ?? k}
        </kbd>
      ))}
    </span>
  );
}

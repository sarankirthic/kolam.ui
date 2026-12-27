"use client";
import { useState } from "react";
import { TbX } from "react-icons/tb";
import { Kbd } from "@/components/ui/kolam/kbd";
import { fieldClass } from "@/components/ui/kolam/input";
import { cn } from "@/lib/utils";
import { useControlled } from "@/lib/kolam/utils";

/** Cmd is stored as "Meta", its name in keyboard events. */
const drawn = (keys: string[]) => keys.map((k) => (k === "Meta" ? "⌘" : k));
const HELD = ["Control", "Shift", "Alt", "Meta"];

/** Set a keyboard shortcut by pressing it. Escape stops, and Backspace clears. */
export function ShortcutRecorder({
  value,
  defaultValue = [],
  onValueChange,
  label,
  taken = [],
  className,
}: {
  /** Key names, such as ["Ctrl", "Shift", "K"]. */
  value?: string[];
  defaultValue?: string[];
  onValueChange?: (keys: string[]) => void;
  label: string;
  /** Shortcuts that are already used, and what for. */
  taken?: { keys: string[]; name: string }[];
  className?: string;
}) {
  const [keys, set] = useControlled(value, defaultValue, onValueChange);
  const [recording, setRecording] = useState(false);
  const [held, setHeld] = useState<string[]>([]);
  const [problem, setProblem] = useState("");
  const stop = () => {
    setRecording(false);
    setHeld([]);
  };
  const modifiers = (e: { ctrlKey: boolean; altKey: boolean; shiftKey: boolean; metaKey: boolean }) =>
    [e.ctrlKey && "Ctrl", e.altKey && "Alt", e.shiftKey && "Shift", e.metaKey && "Meta"].filter((k): k is string => !!k);
  return (
    <div className={cn("grid w-full gap-1.5 text-sm", className)}>
      <span className="font-medium">{label}</span>
      <div className="relative">
        <button
          type="button"
          aria-label={`${label}: ${recording ? "press the keys now" : keys.length ? keys.join(" ") : "not set"}`}
          onClick={() => {
            setProblem("");
            setRecording(true);
          }}
          onBlur={stop}
          onKeyUp={(e) => recording && setHeld(modifiers(e))}
          onKeyDown={(e) => {
            // Tab always moves on, so nobody gets stuck here.
            if (!recording || e.key === "Tab") return;
            e.preventDefault();
            e.stopPropagation();
            const mods = modifiers(e);
            if (HELD.includes(e.key)) return setHeld(mods);
            if (!mods.length && e.key === "Escape") return stop();
            if (!mods.length && e.key === "Backspace") {
              set([]);
              return stop();
            }
            const own = /^F\d+$/.test(e.key);
            if (!own && !mods.some((m) => m !== "Shift")) return setProblem("Add Ctrl, Alt or Cmd, so it does not get in the way of typing.");
            // With Alt held, a Mac reports the symbol typed. The code still names the key.
            const key = /^(Key|Digit)/.test(e.code) ? e.code.replace(/^(Key|Digit)/, "") : e.key === " " ? "Space" : e.key;
            const next = [...mods, key];
            const clash = taken.find((t) => t.keys.join("+").toLowerCase() === next.join("+").toLowerCase());
            if (clash) return setProblem(`Already used for ${clash.name}. Try another.`);
            setProblem("");
            set(next);
            stop();
          }}
          className={cn(
            fieldClass,
            "flex h-10 items-center px-3 pe-10 text-start",
            recording && "border-ring shadow-[0_0_0_4px_color-mix(in_srgb,var(--ring)_24%,transparent)]",
            problem && "border-destructive",
          )}
        >
          {recording ? (
            held.length ? (
              <Kbd keys={drawn(held)} />
            ) : (
              <span className="text-muted-foreground">Press the keys now</span>
            )
          ) : keys.length ? (
            <Kbd keys={drawn(keys)} />
          ) : (
            <span className="text-muted-foreground">Click to set</span>
          )}
        </button>
        {!recording && keys.length > 0 && (
          <button
            type="button"
            aria-label={`Clear ${label}`}
            onClick={() => set([])}
            className="absolute end-1.5 top-1.5 grid size-7 place-items-center rounded-sm text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
          >
            <TbX />
          </button>
        )}
      </div>
      <p role="status" className="min-h-5 text-[13px] text-destructive">
        {problem}
      </p>
    </div>
  );
}

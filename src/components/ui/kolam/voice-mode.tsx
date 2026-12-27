"use client";
import { TbMicrophone, TbMicrophoneOff, TbX } from "react-icons/tb";
import { Button } from "@/components/ui/kolam/button";
import { Swap } from "@/lib/kolam/motion";
import { cn } from "@/lib/utils";
import { clamp } from "@/lib/kolam/utils";

export type VoiceState = "connecting" | "listening" | "thinking" | "speaking";
const words: Record<VoiceState, string> = {
  connecting: "Connecting",
  listening: "Listening",
  thinking: "Thinking",
  speaking: "Speaking",
};
/** Height of each bar compared with the middle one. */
const SHAPE = [0.35, 0.6, 0.85, 1, 0.85, 0.6, 0.35];

/** A spoken conversation in progress: who has the turn, the last words, and controls to mute or end it. */
export function VoiceMode({
  state,
  level,
  caption,
  muted = false,
  onMutedChange,
  onEnd,
  className,
}: {
  state: VoiceState;
  /** Loudness from 0 to 1, from your microphone or player. Without it, the bars move on their own. */
  level?: number;
  /** The words being said, by either side. */
  caption?: string;
  muted?: boolean;
  onMutedChange?: (muted: boolean) => void;
  onEnd?: () => void;
  className?: string;
}) {
  const quiet = state === "listening" && muted;
  const active = (state === "listening" || state === "speaking") && !quiet;
  return (
    <section
      aria-label="Voice conversation"
      className={cn("grid w-full max-w-sm justify-items-center gap-5 rounded-xl bg-card p-7 shadow-raised", className)}
    >
      <div
        aria-hidden
        className={cn(
          "relative grid size-32 place-items-center rounded-full transition-[background-color,color] duration-260",
          state === "speaking" ? "bg-primary text-primary-foreground" : "bg-secondary text-foreground",
          (state === "thinking" || state === "connecting") && "shimmer",
        )}
      >
        <div className="flex h-14 items-center gap-1.5">
          {SHAPE.map((s, i) => (
            <span
              key={i}
              className={cn(
                "w-1.5 rounded-full bg-current transition-[height,opacity] duration-120 ease-out",
                active && level === undefined && "animate-[bars_1.1s_ease-in-out_infinite]",
                !active && "opacity-45",
              )}
              style={{
                height: active ? `${level === undefined ? s * 100 : 12 + clamp(level, 0, 1) * s * 88}%` : 6,
                animationDelay: `${i * -170}ms`,
              }}
            />
          ))}
        </div>
      </div>
      <div className="grid min-h-16 justify-items-center gap-1.5 text-center">
        <p role="status" className="font-medium">
          <Swap id={quiet ? "muted" : state}>{quiet ? "You are muted" : words[state]}</Swap>
        </p>
        {caption && <p className="line-clamp-2 text-sm text-balance text-muted-foreground">{caption}</p>}
      </div>
      <div className="flex gap-3">
        <Button
          variant="secondary"
          aria-pressed={muted}
          className="size-12 rounded-full px-0 text-lg"
          aria-label="Mute microphone"
          onClick={() => onMutedChange?.(!muted)}
        >
          <Swap id={muted}>{muted ? <TbMicrophoneOff className="text-destructive" /> : <TbMicrophone />}</Swap>
        </Button>
        <Button
          variant="destructive"
          className="size-12 rounded-full px-0 text-lg"
          aria-label="End conversation"
          onClick={onEnd}
        >
          <TbX />
        </Button>
      </div>
    </section>
  );
}

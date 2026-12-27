"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import { TbPlayerPauseFilled, TbPlayerPlayFilled } from "react-icons/tb";
import { Swap } from "@/lib/kolam/motion";
import { cn } from "@/lib/utils";

const SPEEDS = [1, 1.25, 1.5, 2, 0.75];
const clock = (s: number) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`;

/** Plays one sound, with its shape to seek through. Good for voice notes and podcasts. */
export function AudioPlayer({
  src,
  title,
  note,
  peaks,
  className,
}: {
  src: string;
  title: string;
  /** A second line, such as who is speaking. */
  note?: string;
  /** Loudness from 0 to 1 along the sound. Without it, the bars are only decoration. */
  peaks?: number[];
  className?: string;
}) {
  const audio = useRef<HTMLAudioElement>(null);
  const [playing, setPlaying] = useState(false);
  const [time, setTime] = useState(0);
  const [length, setLength] = useState(0);
  const [speed, setSpeed] = useState(1);
  const [failed, setFailed] = useState(false);
  const bars = useMemo(
    () => peaks ?? Array.from({ length: 48 }, (_, i) => 0.3 + 0.35 * Math.abs(Math.sin(i * 1.7)) + 0.3 * Math.abs(Math.sin(i * 0.43))),
    [peaks],
  );
  useEffect(() => {
    if (!playing) return;
    // timeupdate only fires about four times a second, which looks jerky here.
    let frame = requestAnimationFrame(function follow() {
      if (audio.current) setTime(audio.current.currentTime);
      frame = requestAnimationFrame(follow);
    });
    return () => cancelAnimationFrame(frame);
  }, [playing]);
  const seek = (t: number) => {
    if (audio.current) audio.current.currentTime = t;
    setTime(t);
  };
  const part = length ? time / length : 0;
  return (
    <section aria-label={title} className={cn("flex w-full items-center gap-4 rounded-xl bg-card p-4 text-sm shadow-raised", className)}>
      <audio
        ref={audio}
        src={src}
        preload="metadata"
        onLoadedMetadata={(e) => {
          setFailed(false);
          setLength(Number.isFinite(e.currentTarget.duration) ? e.currentTarget.duration : 0);
          e.currentTarget.playbackRate = speed;
        }}
        onDurationChange={(e) => Number.isFinite(e.currentTarget.duration) && setLength(e.currentTarget.duration)}
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
        onEnded={() => seek(0)}
        onError={() => setFailed(true)}
      />
      <button
        type="button"
        data-sound="none"
        aria-label={playing ? "Pause" : "Play"}
        disabled={failed}
        onClick={() => (playing ? audio.current?.pause() : void audio.current?.play().catch(() => setFailed(true)))}
        className="grid size-12 shrink-0 place-items-center rounded-full bg-primary text-lg text-primary-foreground transition-[scale,opacity] duration-200 ease-spring active:scale-95 disabled:opacity-40"
      >
        <Swap id={playing}>{playing ? <TbPlayerPauseFilled /> : <TbPlayerPlayFilled />}</Swap>
      </button>
      <div className="min-w-0 flex-1">
        <div className="flex items-baseline justify-between gap-3">
          <p className="truncate font-medium">{title}</p>
          {note && <p className="shrink-0 text-[13px] text-muted-foreground">{note}</p>}
        </div>
        {failed ? (
          <p role="alert" className="mt-2 text-destructive">
            This sound could not be loaded.
          </p>
        ) : (
          <>
            <div className="relative my-1.5 h-9 rounded-xs has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-ring">
              <div aria-hidden className="flex h-full items-center gap-[2px]">
                {bars.map((b, i) => (
                  <span key={i} className={cn("min-w-0 flex-1 rounded-full", (i + 0.5) / bars.length <= part ? "bg-primary" : "bg-input")} style={{ height: `${Math.max(8, b * 100)}%` }} />
                ))}
              </div>
              <input
                type="range"
                dir="ltr"
                aria-label="Position"
                aria-valuetext={`${clock(time)} of ${clock(length)}`}
                min={0}
                max={length || 1}
                step={0.1}
                value={time}
                disabled={!length}
                onChange={(e) => seek(+e.target.value)}
                className="absolute inset-0 m-0 size-full cursor-pointer opacity-0"
              />
            </div>
            <div className="flex items-center justify-between text-xs text-muted-foreground tabular-nums">
              <span>
                {clock(time)} / {clock(length)}
              </span>
              <button
                type="button"
                aria-label={`Speed ${speed}×`}
                onClick={() => {
                  const next = SPEEDS[(SPEEDS.indexOf(speed) + 1) % SPEEDS.length];
                  setSpeed(next);
                  if (audio.current) audio.current.playbackRate = next;
                }}
                className="rounded-full bg-secondary px-2 py-0.5 font-medium text-foreground transition-[background-color,scale] hover:bg-accent active:scale-95"
              >
                {speed}×
              </button>
            </div>
          </>
        )}
      </div>
    </section>
  );
}

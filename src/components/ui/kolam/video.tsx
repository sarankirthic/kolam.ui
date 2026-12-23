"use client";
import { useRef, useState } from "react";
import { TbMaximize, TbPlayerPlay, TbVolume, TbVolumeOff } from "react-icons/tb";
import { MorphingIcon } from "@/components/ui/kolam/morphing-icons";
import { Swap } from "@/lib/kolam/motion";
import { cn } from "@/lib/utils";
import { clamp } from "@/lib/kolam/utils";

const clock = (s: number) => `${Math.floor((s || 0) / 60)}:${String(Math.floor((s || 0) % 60)).padStart(2, "0")}`;
type VideoProps = {
  title: string;
  /** A video file. */
  src?: string;
  /** Or the id of a YouTube video, such as "aqz-KE-bpKQ". Nothing loads from YouTube until it is played, except the picture. */
  youtube?: string;
  poster?: string;
  captions?: string;
  className?: string;
};
/** Plays a file with its own controls, or a YouTube video in YouTube's player. */
export function Video({ youtube, src = "", ...props }: VideoProps) {
  return youtube ? <YouTubeVideo id={youtube} {...props} /> : <FileVideo src={src} {...props} />;
}

const playButton =
  "absolute top-1/2 left-1/2 grid size-14 -translate-1/2 place-items-center rounded-full bg-white/90 text-xl text-[#1a1a1a] shadow-popup transition-[scale] duration-220 ease-spring";

function YouTubeVideo({ id, title, poster, className }: VideoProps & { id: string }) {
  const [playing, setPlaying] = useState(false);
  return (
    <div
      className={cn(
        "relative aspect-video w-full overflow-hidden rounded-xl bg-black text-white shadow-raised",
        className,
      )}
    >
      {playing ? (
        <iframe
          // The privacy-friendly address sets no cookies until the video plays.
          src={`https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0`}
          title={title}
          allow="autoplay; encrypted-media; fullscreen; picture-in-picture"
          referrerPolicy="strict-origin-when-cross-origin"
          allowFullScreen
          className="size-full animate-fade border-0"
        />
      ) : (
        <button
          type="button"
          aria-label={`Play ${title}`}
          onClick={() => setPlaying(true)}
          className="group size-full text-start"
        >
          <img
            src={poster ?? `https://i.ytimg.com/vi/${id}/maxresdefault.jpg`}
            alt=""
            onError={(e) => {
              e.currentTarget.hidden = true;
            }}
            className="size-full object-cover text-transparent"
          />
          <span aria-hidden className="absolute inset-0 bg-linear-to-t from-black/70 via-transparent to-transparent" />
          <span aria-hidden className={cn(playButton, "group-hover:scale-104 group-active:scale-97")}>
            <TbPlayerPlay />
          </span>
          <span className="absolute inset-x-4 bottom-3.5 truncate text-sm font-medium">{title}</span>
        </button>
      )}
    </div>
  );
}

/** Space plays, arrows seek, M mutes, F goes full screen. */
function FileVideo({ src, poster, title, captions, className }: VideoProps & { src: string }) {
  const box = useRef<HTMLDivElement>(null);
  const v = useRef<HTMLVideoElement>(null);
  const [s, set] = useState({ playing: false, time: 0, length: 0, muted: false, error: false });
  const [rate, setRate] = useState(1);
  const toggle = () => {
    const el = v.current!;
    if (el.paused) el.play().catch(() => {});
    else el.pause();
  };
  const mute = () => {
    v.current!.muted = !v.current!.muted;
  };
  const full = () => {
    if (document.fullscreenElement) document.exitFullscreen();
    else box.current!.requestFullscreen?.();
  };
  const seek = (t: number) => {
    v.current!.currentTime = clamp(t, 0, s.length);
  };
  return (
    <div
      ref={box}
      role="group"
      aria-label={title}
      className={cn("group relative w-full overflow-hidden rounded-xl bg-black shadow-raised text-white", className)}
      onKeyDown={(e) => {
        const inButton = (e.target as HTMLElement).tagName === "BUTTON";
        const run: Record<string, () => void> = {
          ArrowRight: () => seek(s.time + 5),
          ArrowLeft: () => seek(s.time - 5),
          m: mute,
          f: full,
          ...(inButton ? {} : { " ": toggle }),
        };
        if (run[e.key]) {
          e.preventDefault();
          run[e.key]();
        }
      }}
    >
      <video
        ref={v}
        src={src}
        poster={poster}
        playsInline
        preload="metadata"
        className="block aspect-video w-full"
        onClick={toggle}
        tabIndex={0}
        aria-label={title}
        onPlay={() => set((x) => ({ ...x, playing: true }))}
        onPause={() => set((x) => ({ ...x, playing: false }))}
        onError={() => set((x) => ({ ...x, error: true }))}
        onTimeUpdate={(e) => {
          const time = e.currentTarget.currentTime;
          set((x) => ({ ...x, time }));
        }}
        onLoadedMetadata={(e) => {
          const length = e.currentTarget.duration;
          set((x) => ({ ...x, length }));
        }}
        onVolumeChange={(e) => {
          const muted = e.currentTarget.muted;
          set((x) => ({ ...x, muted }));
        }}
      >
        {captions && <track kind="captions" src={captions} default />}
      </video>
      {s.error && (
        <p role="alert" className="absolute inset-0 grid place-items-center bg-black/70 text-sm">
          This video could not be loaded. Check the file address.
        </p>
      )}
      {!s.playing && !s.error && (
        <button
          type="button"
          aria-label={`Play ${title}`}
          onClick={toggle}
          className="absolute top-1/2 left-1/2 grid size-14 -translate-1/2 place-items-center animate-pop rounded-full bg-white/90 text-xl text-[#1a1a1a] shadow-popup transition-[scale] duration-220 ease-spring hover:scale-104 active:scale-97"
        >
          <TbPlayerPlay />
        </button>
      )}
      <div
        className={cn(
          "absolute inset-x-0 bottom-0 flex items-center gap-2 bg-linear-to-t from-black/70 to-transparent px-3 pt-10 pb-2 text-[13px] transition-[opacity,translate] duration-240 ease-glide",
          s.playing &&
            "translate-y-3 opacity-0 group-focus-within:translate-y-0 group-focus-within:opacity-100 group-hover:translate-y-0 group-hover:opacity-100",
        )}
      >
        <button type="button" aria-label={s.playing ? "Pause" : "Play"} onClick={toggle} className="p-1.5 text-base">
          <MorphingIcon name={s.playing ? "pause" : "play"} size={18} />
        </button>
        <input
          type="range"
          aria-label="Seek"
          aria-valuetext={`${clock(s.time)} of ${clock(s.length)}`}
          min={0}
          max={s.length || 1}
          step={0.1}
          value={s.time}
          onChange={(e) => seek(+e.target.value)}
          className="h-1 min-w-0 flex-1 accent-[#f4bd3a]"
        />
        <span className="tabular-nums">
          {clock(s.time)} / {clock(s.length)}
        </span>
        <button
          type="button"
          aria-label={`Speed ${rate}×`}
          onClick={() => {
            const r = { 1: 1.5, 1.5: 2, 2: 0.5, 0.5: 1 }[rate]!;
            setRate(r);
            v.current!.playbackRate = r;
          }}
          className="w-9 p-1 tabular-nums"
        >
          <Swap id={rate}>{rate}×</Swap>
        </button>
        <button type="button" aria-label={s.muted ? "Unmute" : "Mute"} onClick={mute} className="p-1.5 text-base">
          <Swap id={s.muted}>{s.muted ? <TbVolumeOff /> : <TbVolume />}</Swap>
        </button>
        <button type="button" aria-label="Full screen" onClick={full} className="p-1.5 text-base">
          <TbMaximize />
        </button>
      </div>
    </div>
  );
}

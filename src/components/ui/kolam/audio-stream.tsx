"use client";
import { type ReactNode, useEffect, useRef, useState } from "react";
import { TbMicrophone, TbPlayerPause, TbPlayerPlay, TbPlayerStop } from "react-icons/tb";
import { Button } from "@/components/ui/kolam/button";
import { Swap } from "@/lib/kolam/motion";
import { cn } from "@/lib/utils";
import { clamp, useReducedMotion } from "@/lib/kolam/utils";

/** A made-up voice: words, gaps and a few loud moments. The same column always gets the same height. */
const noise = (n: number) => {
  const s = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return s - Math.floor(s);
};
const smooth = (x: number) => {
  const i = Math.floor(x),
    f = x - i;
  return noise(i) + (noise(i + 1) - noise(i)) * f * f * (3 - 2 * f);
};
const voice = (n: number) => clamp(0.1 + smooth(n / 11) ** 2 * (0.25 + noise(n * 3 + 7) * 0.95), 0.06, 1);

const clock = (s: number) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`;

type Sound = { context: AudioContext; analyser: AnalyserNode; stop: () => void };
function listen(connect: (context: AudioContext, analyser: AnalyserNode) => void, stop: () => void): Sound {
  const context = new AudioContext();
  const analyser = context.createAnalyser();
  analyser.fftSize = 1024;
  connect(context, analyser);
  return {
    context,
    analyser,
    stop: () => {
      stop();
      void context.close();
    },
  };
}

/** A sound wave made of dots that streams across the page. Runs by itself, or follows a microphone or an audio file. */
export function AudioStream({
  source = "animation",
  src,
  label = "Sound wave",
  color = "#ff5e1f",
  gap = 5,
  dot = 1.6,
  speed = 100,
  className,
}: {
  source?: "animation" | "microphone" | "file";
  /** The audio file, when `source` is "file". */
  src?: string;
  label?: string;
  /** Any CSS color, or "currentColor". */
  color?: string;
  /** Space between dots, in pixels. */
  gap?: number;
  /** Width of each dot, in pixels. */
  dot?: number;
  /** Pixels the wave travels each second. */
  speed?: number;
  className?: string;
}) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const audio = useRef<HTMLAudioElement>(null);
  const sound = useRef<Sound | null>(null);
  const live = useRef(false);
  const wake = useRef<() => void>(() => {});
  const ask = useRef(0);
  const reduced = useReducedMotion();
  const [state, setState] = useState<"idle" | "asking" | "on">("idle");
  const [error, setError] = useState("");
  const [time, setTime] = useState([0, 0]);

  const turnOff = () => {
    ask.current++;
    live.current = false;
    sound.current?.stop();
    sound.current = null;
  };

  // A new source starts from silence, and leaving the page lets go of the microphone.
  useEffect(() => {
    setState("idle");
    setError("");
    setTime([0, 0]);
    return turnOff;
  }, [source, src]);

  useEffect(() => {
    const c = canvas.current!,
      g = c.getContext("2d")!,
      samples = new Uint8Array(1024);
    let frame = 0,
      last = 0,
      drawn = 0,
      w = 0,
      h = 0,
      shift = 0,
      count = 0,
      loudest = 0.15,
      peak = 0,
      visible = true,
      levels: number[] = [];

    /** How loud it is now, from 0 to 1, against the loudest moment so far. */
    const hear = () => {
      const s = sound.current;
      if (!s || !live.current) return 0;
      s.analyser.getByteTimeDomainData(samples);
      let most = 0;
      for (const v of samples) most = Math.max(most, Math.abs(v - 128) / 128);
      loudest = Math.max(0.15, loudest * 0.9995, most);
      return most < 0.012 ? 0 : (most / loudest) ** 0.85;
    };
    const paint = () => {
      const middle = Math.round(h / 2),
        rows = Math.floor((middle - dot) / gap);
      g.clearRect(0, 0, w, h);
      g.strokeStyle = color === "currentColor" ? getComputedStyle(c).color : color;
      g.lineWidth = dot;
      g.setLineDash([dot, gap - dot]);
      g.beginPath();
      levels.forEach((level, i) => {
        const x = i * gap + shift - gap / 2,
          reach = Math.round(level * rows) * gap + dot / 2;
        g.moveTo(x, middle - dot / 2);
        g.lineTo(x, middle + reach);
        if (reach < gap) return;
        g.moveTo(x, middle + dot / 2);
        g.lineTo(x, middle - reach);
      });
      g.stroke();
    };
    const tick = (now: number) => {
      const passed = Math.min(now - last, 60) / 1000;
      last = now;
      const own = source === "animation";
      peak = Math.max(peak, own ? 0 : hear());
      // A paused file holds still. A stopped microphone runs out to a flat line.
      if (own || live.current || source === "microphone") shift += passed * speed;
      while (shift >= gap) {
        shift -= gap;
        levels.unshift(own ? voice(count++) : peak);
        levels.length = Math.ceil(w / gap) + 2;
        peak = 0;
      }
      // With less motion on, the picture changes twice a second instead of sliding.
      if (!reduced || now - drawn > 500) {
        paint();
        drawn = now;
      }
      const moving = own ? !reduced : live.current || (source === "microphone" && levels.some((l) => l > 0));
      frame = moving && visible ? requestAnimationFrame(tick) : 0;
      if (!moving) paint();
    };
    const run = () => {
      if (frame || !visible) return;
      last = performance.now();
      frame = requestAnimationFrame(tick);
    };
    wake.current = run;
    const resize = new ResizeObserver(() => {
      const d = window.devicePixelRatio || 1;
      w = c.clientWidth;
      h = c.clientHeight;
      c.width = w * d;
      c.height = h * d;
      g.setTransform(d, 0, 0, d, 0, 0);
      const need = Math.ceil(w / gap) + 2;
      while (levels.length < need) levels.push(source === "animation" ? voice(-levels.length) : 0);
      levels = levels.slice(0, need);
      paint();
    });
    resize.observe(c);
    const seen = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      if (visible) run();
    });
    seen.observe(c);
    return () => {
      cancelAnimationFrame(frame);
      resize.disconnect();
      seen.disconnect();
    };
  }, [source, src, color, gap, dot, speed, reduced]);

  const toggleMicrophone = async () => {
    if (state !== "idle") {
      turnOff();
      setState("idle");
      return;
    }
    const turn = ++ask.current;
    setError("");
    setState("asking");
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const release = () => stream.getTracks().forEach((t) => t.stop());
      if (turn !== ask.current) return release();
      sound.current = listen((context, analyser) => context.createMediaStreamSource(stream).connect(analyser), release);
      live.current = true;
      setState("on");
      wake.current();
    } catch (e) {
      if (turn !== ask.current) return;
      setState("idle");
      setError(
        e instanceof DOMException && e.name === "NotAllowedError"
          ? "Microphone access is blocked. Allow it in your browser's site settings, then try again."
          : "No microphone found. Connect one, then try again.",
      );
    }
  };

  const toggleFile = async () => {
    const el = audio.current!;
    if (state === "on") return el.pause();
    setError("");
    try {
      sound.current ??= listen(
        (context, analyser) => {
          context.createMediaElementSource(el).connect(analyser);
          analyser.connect(context.destination);
        },
        () => el.pause(),
      );
      await sound.current.context.resume();
      await el.play();
    } catch {
      setError("This audio file can't be played. Try another one.");
    }
  };

  const on = state === "on";
  const control = (press: () => void, icon: ReactNode, text: string) => (
    <Button variant="outline" size="sm" data-sound="none" onClick={press}>
      <Swap id={text}>
        {icon}
        {text}
      </Swap>
    </Button>
  );
  return (
    <div className={cn("w-full", className)}>
      <canvas ref={canvas} role="img" aria-label={label} className="block h-56 w-full mask-x-from-92% mask-x-to-100%" />
      {source !== "animation" && (
        <div className="mt-4 flex flex-wrap items-center justify-center gap-3 text-[13px] text-muted-foreground">
          {source === "microphone" ? (
            <>
              {control(
                toggleMicrophone,
                state === "idle" ? <TbMicrophone /> : <TbPlayerStop />,
                { idle: "Start microphone", asking: "Cancel", on: "Stop" }[state],
              )}
              {!error && (
                <span aria-live="polite">
                  {{ idle: "Nothing is recorded or sent.", asking: "Waiting for permission", on: "Listening" }[state]}
                </span>
              )}
            </>
          ) : (
            <>
              {/* A new element for each file, because the browser ties an element to one audio graph. */}
              <audio
                key={src}
                ref={audio}
                src={src}
                crossOrigin="anonymous"
                preload="metadata"
                onPlay={() => {
                  live.current = true;
                  setState("on");
                  wake.current();
                }}
                onPause={() => {
                  live.current = false;
                  setState("idle");
                }}
                onLoadedMetadata={(e) => setTime([0, e.currentTarget.duration])}
                onTimeUpdate={(e) => setTime([e.currentTarget.currentTime, e.currentTarget.duration])}
              />
              {control(toggleFile, on ? <TbPlayerPause /> : <TbPlayerPlay />, on ? "Pause" : "Play")}
              <span className="tabular-nums">
                {clock(time[0])} / {clock(Number.isFinite(time[1]) ? time[1] : 0)}
              </span>
            </>
          )}
          {error && (
            <p role="alert" className="w-full text-center text-destructive">
              {error}
            </p>
          )}
        </div>
      )}
    </div>
  );
}

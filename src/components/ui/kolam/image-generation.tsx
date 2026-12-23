"use client";
import { type ReactNode } from "react";
import { TbDownload, TbRefresh, TbSparkles } from "react-icons/tb";
import { Roll, Swap } from "@/lib/kolam/motion";
import { cn } from "@/lib/utils";
import { clamp } from "@/lib/kolam/utils";

const stages = [
  { until: 30, text: "Sketching the scene" },
  { until: 65, text: "Adding color and light" },
  { until: 100, text: "Sharpening details" },
];

/** A soft cloud of color that clears into the finished picture as `progress` goes from 0 to 100. */
export function ImageGeneration({
  prompt,
  src,
  progress,
  status,
  colors = ["#f59e8b", "#8b7cf6", "#38bdf8", "#fbbf72"],
  onRetry,
  ratio = 4 / 3,
  className,
}: {
  prompt: string;
  src?: string;
  progress: number;
  /** Replaces the built-in stage names. */
  status?: string;
  /** Four colors for the cloud. Taking them from the picture makes the change softer. */
  colors?: [string, string, string, string] | string[];
  onRetry?: () => void;
  ratio?: number;
  className?: string;
}) {
  const p = clamp(progress, 0, 100),
    done = p >= 100 && !!src;
  const clear = src ? clamp((p - 15) / 85, 0, 1) : 0;
  const stage = status ?? stages.find((s) => p < s.until)?.text ?? "Almost there";
  const tool = (label: string, icon: ReactNode, act: { href?: string; onClick?: () => void }) => {
    const look =
      "grid size-8 place-items-center rounded-md text-base text-muted-foreground transition-colors duration-150 hover:bg-accent hover:text-foreground";
    return act.href ? (
      <a href={act.href} download="image" aria-label={label} className={look}>
        {icon}
      </a>
    ) : (
      <button type="button" aria-label={label} onClick={act.onClick} className={look}>
        {icon}
      </button>
    );
  };
  return (
    <figure className={cn("w-full max-w-lg overflow-hidden rounded-2xl bg-card p-2 shadow-raised", className)}>
      <div className="relative isolate overflow-hidden rounded-xl bg-muted" style={{ aspectRatio: ratio }}>
        <div aria-hidden className={cn("absolute inset-0 transition-opacity duration-500", done && "opacity-0")}>
          {colors.slice(0, 4).map((c, i) => (
            <span
              key={i}
              className="absolute size-[95%] animate-[cloud_9s_ease-in-out_infinite_alternate] rounded-full"
              style={{
                background: `radial-gradient(closest-side, ${c}, transparent)`,
                left: `${[-20, 32, -8, 40][i]}%`,
                top: `${[-30, -22, 32, 38][i]}%`,
                animationDelay: `${i * -2.6}s`,
                animationDirection: i % 2 ? "alternate-reverse" : undefined,
                animationPlayState: done ? "paused" : undefined,
              }}
            />
          ))}
        </div>
        {src && (
          <img
            src={src}
            alt={done ? prompt : ""}
            className="absolute inset-0 size-full object-cover transition-[filter,opacity,scale] duration-500 ease-out"
            style={{
              opacity: Math.min(1, clear * 1.7),
              filter: done ? "none" : `blur(${((1 - clear) ** 1.4 * 34).toFixed(1)}px)`,
              scale: 1 + (1 - clear) * 0.1,
            }}
          />
        )}
        <div
          className={cn(
            "absolute inset-x-3 bottom-3 flex items-center gap-2 rounded-full bg-black/45 px-3.5 py-2 text-[13px] text-white transition-[opacity,translate] duration-260 ease-glide",
            done && "translate-y-2 opacity-0",
          )}
        >
          <TbSparkles aria-hidden className="shrink-0" />
          <Swap id={stage}>{stage}</Swap>
          <span
            role="progressbar"
            aria-label="Making image"
            aria-valuenow={Math.round(p)}
            aria-valuemin={0}
            aria-valuemax={100}
            className="ms-auto h-1 w-20 shrink-0 overflow-hidden rounded-full bg-white/25"
          >
            <span
              className="block h-full origin-left rounded-full bg-white transition-[scale] duration-300 ease-out"
              style={{ scale: `${p / 100} 1` }}
            />
          </span>
          <span className="w-9 text-end tabular-nums">
            <Roll>{`${Math.round(p)}%`}</Roll>
          </span>
        </div>
      </div>
      <figcaption className="flex min-h-11 items-center gap-1 ps-2 pt-1.5 text-sm">
        <span className="line-clamp-2 flex-1 leading-5">{prompt}</span>
        <span inert={!done} className={cn("flex transition-opacity duration-260", !done && "opacity-30")}>
          {onRetry && tool("Make another", <TbRefresh />, { onClick: onRetry })}
          {tool("Download image", <TbDownload />, { href: src ?? "#" })}
        </span>
      </figcaption>
    </figure>
  );
}

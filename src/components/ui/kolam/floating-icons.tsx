"use client";
import { type CSSProperties, type ReactNode, useEffect, useRef, useState } from "react";
import { play } from "@/lib/kolam/motion";
import { cn } from "@/lib/utils";

/* Where each tile sits in a wide box and in a narrow one, then its tilt, how far it drifts and how long that takes. */
const spots = [
  { wide: ["13%", "20%"], narrow: ["14%", "12%"], tilt: 11, x: 8, y: -16, s: 9 },
  { wide: ["87%", "19%"], narrow: ["85%", "13%"], tilt: 26, x: -9, y: 15, s: 10.5 },
  { wide: ["8%", "66%"], narrow: ["13%", "87%"], tilt: -7, x: 10, y: 13, s: 11 },
  { wide: ["92%", "64%"], narrow: ["87%", "86%"], tilt: -24, x: -7, y: -14, s: 9.5 },
  { wide: ["22%", "50%"], narrow: ["25%", "87%"], tilt: -13, x: -8, y: 12, s: 8.5 },
  { wide: ["78%", "47%"], narrow: ["68%", "12%"], tilt: 7, x: 9, y: -12, s: 10 },
];

/** Icon tiles that drift around your content, over glowing dots. Extra icons take turns in the tiles. */
export function FloatingIcons({
  icons,
  children,
  color = "#ff5a14",
  glow = "#ffe7a0",
  swapEvery = 2000,
  className,
}: {
  icons: ReactNode[];
  children?: ReactNode;
  /** The background. White text has to be readable on it. */
  color?: string;
  /** The light at the bottom, and the dots. */
  glow?: string;
  /** Milliseconds between icon changes. Zero keeps the icons as they are. */
  swapEvery?: number;
  className?: string;
}) {
  const box = useRef<HTMLDivElement>(null);
  const tiles = useRef<(HTMLSpanElement | null)[]>([]);
  const [inView, setInView] = useState(true);
  const [shown, setShown] = useState(() => spots.map((_, i) => i));
  const count = icons.length;

  useEffect(() => {
    const seen = new IntersectionObserver(([e]) => setInView(e.isIntersecting));
    seen.observe(box.current!);
    return () => seen.disconnect();
  }, []);

  useEffect(() => {
    if (!inView || !swapEvery || count <= spots.length) return;
    let turn = 0,
      next = spots.length;
    const timer = setInterval(() => {
      if (document.hidden) return;
      // Steps of five visit all six tiles, and neighbours never change one after the other.
      const spot = (turn++ * 5 + 4) % spots.length,
        tile = tiles.current[spot];
      const out = play(tile, [{ opacity: 1 }, { opacity: 0, scale: 0.92 }], {
        duration: 260,
        easing: "ease-in",
        fill: "forwards",
      });
      if (!out) return;
      out.onfinish = () => {
        setShown((now) => {
          while (now.includes(next % count)) next++;
          return now.map((icon, i) => (i === spot ? next % count : icon));
        });
        play(tile, [{ opacity: 0, scale: 0.92 }, { opacity: 1 }], { duration: 420 });
        out.cancel();
      };
    }, swapEvery);
    return () => clearInterval(timer);
  }, [inView, swapEvery, count]);

  return (
    <div
      ref={box}
      style={{ "--base": color, "--glow": glow } as CSSProperties}
      className={cn(
        "@container relative isolate grid min-h-110 w-full place-items-center overflow-hidden rounded-xl bg-(--base) text-white",
        !inView && "**:[animation-play-state:paused]",
        className,
      )}
    >
      <div aria-hidden className="pointer-events-none absolute inset-0 -z-10">
        {/* Light drifts underneath a sheet with small holes in it, so the dots shimmer without being redrawn. */}
        <div className="absolute inset-0 bg-[color-mix(in_oklab,var(--glow)_34%,var(--base))]" />
        <div className="absolute -inset-1/2 animate-[dots-drift_16s_ease-in-out_infinite_alternate] bg-[radial-gradient(22%_26%_at_32%_40%,var(--glow),transparent),radial-gradient(18%_24%_at_66%_58%,var(--glow),transparent),radial-gradient(16%_18%_at_54%_30%,var(--base),transparent)] opacity-70" />
        <div className="absolute inset-0 bg-(--base) mask-[radial-gradient(circle_at_center,transparent_.8px,#000_1.35px)] mask-size-[6px_6px]" />
        <div className="absolute inset-x-0 -bottom-24 mx-auto h-72 w-[62%] min-w-90 origin-bottom animate-[glow-breathe_7s_ease-in-out_infinite_alternate] bg-[radial-gradient(50%_50%_at_50%_72%,var(--glow)_38%,color-mix(in_oklab,var(--glow)_45%,transparent)_62%,transparent)]" />
        {spots.map((p, i) =>
          i < count ? (
            <span
              key={i}
              style={
                {
                  "--x": p.wide[0],
                  "--y": p.wide[1],
                  "--nx": p.narrow[0],
                  "--ny": p.narrow[1],
                  "--dx": `${p.x}px`,
                  "--dy": `${p.y}px`,
                  "--tilt": `${p.tilt}deg`,
                  animationDuration: `${p.s}s`,
                  animationDelay: `${-p.s * (i / 6)}s`,
                } as CSSProperties
              }
              className={cn(
                "absolute top-(--ny) left-(--nx) -mt-6 -ml-6 animate-[tile-drift_9s_ease-in-out_infinite_alternate] @2xl:-mt-8 @2xl:-ml-8",
                i > 3 ? "hidden @2xl:block @4xl:top-(--y) @4xl:left-(--x)" : "@2xl:top-(--y) @2xl:left-(--x)",
              )}
            >
              <span
                ref={(el) => {
                  tiles.current[i] = el;
                }}
                data-tile
                className="grid size-12 place-items-center rounded-md border border-dashed border-white/65 bg-[color-mix(in_oklab,white_9%,var(--base))] text-xl text-white/85 @2xl:size-16 @2xl:text-[26px]"
              >
                {icons[shown[i] % count]}
              </span>
            </span>
          ) : null,
        )}
      </div>
      <div className="px-6 pt-28 pb-32 text-center @2xl:py-16 @4xl:max-w-[56%]">{children}</div>
    </div>
  );
}

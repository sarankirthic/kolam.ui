"use client";
import { type CSSProperties, type ReactNode, useEffect, useLayoutEffect, useRef, useState } from "react";
import { useControlled } from "@/lib/kolam/utils";
import { cn } from "@/lib/utils";

export type FolderSheet = {
  title: string;
  /** A short line under the title. */
  note?: string;
  href?: string;
  /** Small label in the corner of the sheet. */
  tag?: string;
  /** Color of its dot in the list on the front. */
  color?: string;
};

/** How far the back of the folder stands above the front, in px. */
const BACK = 74;
const PALETTE = ["#140728", "#5b21b6", "#a855f7", "#fdf2ff", "#ec2f8c", "#3b0f7a"];
const bouncy = "cubic-bezier(.34, 1.36, .5, 1)";

/** A rounded box with a tab: on the left for the front, on the right for the back. */
function outline(w: number, h: number, back: boolean) {
  const r = 22,
    a = Math.round(w * (back ? 0.43 : 0.35)),
    drop = back ? 34 : 32,
    [left, right] = back ? [drop, 0] : [0, drop];
  return `M0 ${left + r}A${r} ${r} 0 0 1 ${r} ${left}L${a} ${left}C${a + 26} ${left} ${a + 28} ${right} ${a + 54} ${right}L${w - r} ${right}A${r} ${r} 0 0 1 ${w} ${right + r}L${w} ${h - r}A${r} ${r} 0 0 1 ${w - r} ${h}L${r} ${h}A${r} ${r} 0 0 1 0 ${h - r}Z`;
}

/** Still, marbled paint. Drawn once, small, and stretched to fit. */
function Marble({ colors, seed, className }: { colors: string[]; seed: number; className?: string }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const key = colors.join("|");
  useEffect(() => {
    const canvas = ref.current!,
      ctx = canvas.getContext("2d", { willReadFrequently: true });
    if (!ctx) return;
    const { width: w, height: h } = canvas,
      list = key.split("|");
    // The browser mixes the colors, so any CSS color works.
    const ramp = ctx.createLinearGradient(0, 0, w, 0);
    list.forEach((c, i) => ramp.addColorStop(i / Math.max(1, list.length - 1), c));
    ctx.fillStyle = ramp;
    ctx.fillRect(0, 0, w, 1);
    const mix = ctx.getImageData(0, 0, w, 1).data,
      image = ctx.createImageData(w, h);
    for (let y = 0; y < h; y++)
      for (let x = 0; x < w; x++) {
        let u = (x / w) * 2.4 + seed * 1.7,
          v = (y / w) * 2.4 + seed * 0.9;
        for (let k = 1; k < 5; k++) {
          u += (0.75 / k) * Math.sin(k * 1.6 * v + seed + k);
          v += (0.75 / k) * Math.cos(k * 1.4 * u + seed * 2);
        }
        const at = Math.floor((0.5 + 0.5 * Math.sin(u * 1.5 + v * 1.9)) * (w - 1)) * 4,
          to = (y * w + x) * 4;
        for (let c = 0; c < 4; c++) image.data[to + c] = mix[at + c];
      }
    ctx.putImageData(image, 0, 0);
  }, [key, seed]);
  return <canvas ref={ref} width={320} height={240} aria-hidden className={cn("absolute inset-0 size-full", className)} />;
}

/** A glass folder. Point at it and the sheets peek out; press it and they fan open as links. */
export function FolderCard({
  title,
  subtitle,
  description,
  icon,
  badge,
  sheets,
  listLabel,
  action,
  colors = PALETTE,
  accent = "#7c3aed",
  open: openProp,
  defaultOpen = false,
  onOpenChange,
  className,
}: {
  title: string;
  subtitle?: ReactNode;
  description?: ReactNode;
  icon?: ReactNode;
  badge?: ReactNode;
  /** What is inside, back to front. Three to six look best. */
  sheets: FolderSheet[];
  /** Heading of the list on the front. */
  listLabel?: string;
  /** A link or button at the bottom of the front. */
  action?: ReactNode;
  /** Two or more CSS colors for the marbled paint, without variables. */
  colors?: string[];
  /** Color of the icon. */
  accent?: string;
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  className?: string;
}) {
  const [open, setOpen] = useControlled(openProp, defaultOpen, onOpenChange);
  const front = useRef<HTMLDivElement>(null);
  const toggle = useRef<HTMLButtonElement>(null);
  const [[w, h], setSize] = useState([0, 0]);
  useLayoutEffect(() => {
    const el = front.current!,
      measure = () => setSize([el.offsetWidth, el.offsetHeight]);
    measure();
    const watch = new ResizeObserver(measure);
    watch.observe(el);
    return () => watch.disconnect();
  }, []);
  const shape = w ? outline(w, h, false) : "",
    backShape = w ? outline(w, h + BACK, true) : "";
  const last = sheets.length - 1;

  return (
    <div
      data-open={open}
      onKeyDown={(e) => {
        if (e.key !== "Escape" || !open) return;
        e.stopPropagation();
        setOpen(false);
        toggle.current?.focus();
      }}
      // --k is how far the folder is open, from 0 to 1. Everything that moves is worked out from it.
      className={cn(
        "relative isolate w-full max-w-100 [--k:0] data-[open=false]:hover:[--k:.36] data-[open=true]:[--k:1]",
        className,
      )}
      style={{ paddingTop: BACK }}
    >
      <span aria-hidden className="absolute inset-x-[8%] -bottom-3 h-16 rounded-full bg-black/25 blur-2xl dark:bg-black/60" />
      <div
        aria-hidden
        className="absolute inset-0 origin-bottom transition-[scale] duration-700 ease-glide"
        style={{ clipPath: backShape && `path("${backShape}")`, scale: "1 calc(1 - var(--k) * .24)" }}
      >
        <Marble colors={colors} seed={1} />
      </div>

      <ul inert={!open} aria-label={title} className="absolute inset-x-[9%]" style={{ top: BACK }}>
        {sheets.map((sheet, i) => {
          const side = last ? (i / last) * 2 - 1 : 0;
          const Tag = sheet.href ? "a" : "div";
          return (
            <li key={sheet.title}>
              <Tag
                href={sheet.href}
                className="absolute inset-x-0 top-0 block h-44 origin-bottom overflow-hidden rounded-lg text-white shadow-popup outline-offset-2 transition-[translate,rotate] duration-700 [--lift:0px] hover:[--lift:-12px] focus-visible:outline-2 focus-visible:outline-ring focus-visible:[--lift:-12px]"
                style={
                  {
                    translate: `calc(${side * 11}% * var(--k)) calc(${i * 3 - 6}px - ${72 + (last - i) * 26}px * var(--k) + var(--lift))`,
                    rotate: `calc(${side * 7}deg * var(--k))`,
                    transitionTimingFunction: bouncy,
                    transitionDelay: open ? `${(last - i) * 40}ms` : "0ms",
                  } as CSSProperties
                }
              >
                <Marble colors={colors} seed={i * 2.3 + 2} />
                <span aria-hidden className="absolute inset-0 bg-linear-to-b from-black/65 to-black/15" />
                <span className="relative grid gap-0.5 px-4 pt-3">
                  <span className="truncate text-[15px] leading-5 font-semibold">{sheet.title}</span>
                  {sheet.note && <span className="truncate font-mono text-[11px] text-white/85">{sheet.note}</span>}
                </span>
                {sheet.tag && (
                  <span className="absolute bottom-3 left-4 rounded-sm bg-black/45 px-2 py-0.5 text-[11px]">{sheet.tag}</span>
                )}
              </Tag>
            </li>
          );
        })}
      </ul>

      <div
        ref={front}
        className="relative origin-bottom backdrop-blur-xl backdrop-saturate-150 transition-transform duration-700"
        style={{
          clipPath: shape && `path("${shape}")`,
          transform: "perspective(900px) rotateX(calc(var(--k) * -22deg))",
          transitionTimingFunction: bouncy,
        }}
      >
        <span aria-hidden className="absolute inset-0 bg-linear-to-b from-card/60 via-card/70 to-card/90" />
        <button
          ref={toggle}
          type="button"
          aria-expanded={open}
          aria-label={`${title}, ${sheets.length} inside`}
          onClick={() => setOpen(!open)}
          className="peer absolute inset-0 cursor-pointer outline-none"
        />
        <svg
          aria-hidden
          className="pointer-events-none absolute inset-0 size-full fill-none stroke-white/80 stroke-2 peer-focus-visible:stroke-ring peer-focus-visible:stroke-[6] dark:stroke-white/25"
        >
          <path d={shape} />
        </svg>
        <div className="pointer-events-none relative grid gap-3 px-5 pt-5 pb-5">
          <div className="flex min-h-11 items-end justify-between gap-3">
            {icon && (
              <span
                className="grid size-11 place-items-center rounded-md bg-card/85 shadow-raised [&_svg]:size-5.5"
                style={{ color: `color-mix(in oklab, ${accent} 70%, var(--foreground))` }}
              >
                {icon}
              </span>
            )}
            {badge && (
              <span className="ml-auto rounded-full bg-card/85 px-2.5 py-1 font-mono text-[11px] font-semibold shadow-raised">
                {badge}
              </span>
            )}
          </div>
          <div>
            <h3 className="text-lg leading-6 font-semibold tracking-tight">{title}</h3>
            {subtitle && <p className="font-mono text-[11px] text-foreground/70">{subtitle}</p>}
            {description && <p className="mt-2 text-[13px] leading-[1.45] text-foreground/80">{description}</p>}
          </div>
          <div className="border-t border-foreground/10 pt-3">
            {listLabel && <p className="mb-2 text-xs font-medium text-foreground/70">{listLabel}</p>}
            <ul className="grid grid-cols-2 gap-x-4 gap-y-1 text-xs">
              {sheets.map((sheet, i) => (
                <li key={sheet.title} className="flex min-w-0 items-center gap-2">
                  <span
                    aria-hidden
                    className="size-1.5 shrink-0 rounded-full"
                    style={{ background: sheet.color ?? `var(--chart-${(i % 8) + 1})` }}
                  />
                  <span className="truncate">{sheet.title}</span>
                </li>
              ))}
            </ul>
          </div>
          {action && <div className="pointer-events-auto mt-3 grid">{action}</div>}
        </div>
      </div>
    </div>
  );
}

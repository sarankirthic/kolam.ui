"use client";
import { type ComponentProps, type CSSProperties, type ReactNode, useEffect, useRef, useState } from "react";
import { TbBolt, TbCheck, TbLock, TbMessage2, TbPackage, TbPointerFilled } from "react-icons/tb";
import { Roll } from "@/lib/kolam/motion";
import { cn } from "@/lib/utils";

/** Boxes of different sizes that fit together. One across on phones, two when there is room, then six columns. */
export function BentoGrid({ className, ...props }: ComponentProps<"div">) {
  return (
    <div className="@container w-full">
      <div className={cn("grid grid-cols-1 gap-3 @md:grid-cols-2 @2xl:grid-cols-6", className)} {...props} />
    </div>
  );
}

const spans = {
  2: "@2xl:col-span-2",
  3: "@2xl:col-span-3",
  4: "@md:col-span-2 @2xl:col-span-4",
  6: "@md:col-span-2 @2xl:col-span-6",
};
/** A box with something to look at, then a title and a line of text. */
export function BentoCard({
  title,
  description,
  span = 2,
  children,
  className,
}: {
  title: string;
  description?: string;
  /** How many of the six columns it takes on wide screens. */
  span?: keyof typeof spans;
  children?: ReactNode;
  className?: string;
}) {
  return (
    <section
      className={cn(
        "flex min-h-72 min-w-0 flex-col overflow-hidden rounded-2xl bg-card shadow-raised",
        spans[span],
        className,
      )}
    >
      <div className="relative grid min-h-0 flex-1 place-items-center overflow-hidden">{children}</div>
      <div className="px-5 pt-1 pb-5">
        <h3 className="font-semibold tracking-tight">{title}</h3>
        {description && <p className="mt-1 text-sm leading-5 text-muted-foreground">{description}</p>}
      </div>
    </section>
  );
}

/* ---- Things to put in a box ---- */

const flow = [
  { icon: <TbBolt />, kind: "When", text: "A new order comes in", tint: "var(--chart-1)" },
  { icon: <TbPackage />, kind: "Then", text: "Check the stock", tint: "var(--chart-2)" },
  { icon: <TbMessage2 />, kind: "Then", text: "Message the team", tint: "var(--chart-3)" },
];
/** Steps that light up one after another. */
export function BentoWorkflow({ steps = flow }: { steps?: typeof flow }) {
  const cycle = steps.length * 1.7;
  return (
    <ol className="grid w-full max-w-72 px-4 py-5">
      {steps.map((s, i) => (
        <li key={s.text} className="grid justify-items-center">
          {i > 0 && <span aria-hidden className="h-4 w-px bg-input" />}
          <span
            className="flex w-full items-center gap-3 rounded-xl bg-background p-2.5 shadow-raised"
            style={{ animation: `bento-step ${cycle}s ease-in-out ${i * 1.7 - cycle * 0.08}s infinite backwards` }}
          >
            <span
              className="grid size-9 shrink-0 place-items-center rounded-lg text-lg"
              style={{ color: s.tint, background: `color-mix(in srgb, ${s.tint} 16%, transparent)` }}
            >
              {s.icon}
            </span>
            <span className="text-[13px] leading-4.5">
              <span className="block text-muted-foreground">{s.kind}</span>
              <span className="font-medium">{s.text}</span>
            </span>
          </span>
        </li>
      ))}
    </ol>
  );
}

/** A lock with rings going out from it. */
export function BentoShield() {
  return (
    <div className="relative grid size-52 place-items-center text-(--chart-3)">
      {[0, 1, 2].map((i) => (
        <span
          key={i}
          aria-hidden
          className="absolute inset-0 rounded-full border border-current"
          style={{ animation: `bento-ring 4.5s ease-out ${i * -1.5}s infinite` }}
        />
      ))}
      <span className="absolute size-28 rounded-full bg-[radial-gradient(closest-side,color-mix(in_srgb,var(--chart-3)_26%,transparent),transparent)]" />
      <span className="relative grid size-16 place-items-center rounded-2xl bg-background text-3xl shadow-raised">
        <TbLock />
        <span className="absolute -end-1.5 -bottom-1.5 grid size-6 place-items-center rounded-full bg-(--chart-3) text-sm text-white">
          <TbCheck />
        </span>
      </span>
    </div>
  );
}

/** Two named pointers moving over a page. */
export function BentoCursors({ names = ["Meera", "Arjun"] }: { names?: [string, string] }) {
  const paths = [
    { x1: "96px", y1: "34px", x2: "40px", y2: "78px", at: "start-[14%] top-[16%]", tint: "var(--chart-7)" },
    { x1: "-84px", y1: "-46px", x2: "-120px", y2: "14px", at: "start-[72%] top-[62%]", tint: "var(--chart-2)" },
  ];
  return (
    <div className="relative h-full min-h-44 w-full">
      <div
        aria-hidden
        className="absolute inset-x-8 top-7 -bottom-4 grid content-start gap-2.5 rounded-t-xl bg-background p-4 shadow-raised"
      >
        <span className="h-3 w-2/5 rounded-full bg-input" />
        {[92, 78, 85, 40].map((w) => (
          <span key={w} className="h-2 rounded-full bg-muted" style={{ width: `${w}%` }} />
        ))}
      </div>
      {paths.map((p, i) => (
        <span
          key={names[i]}
          className={cn("absolute", p.at)}
          style={
            {
              color: p.tint,
              "--x1": p.x1,
              "--y1": p.y1,
              "--x2": p.x2,
              "--y2": p.y2,
              animation: `bento-cursor ${7 + i * 1.6}s cubic-bezier(.45,0,.2,1) ${i * -2}s infinite`,
            } as CSSProperties
          }
        >
          <TbPointerFilled aria-hidden className="text-lg" />
          <span className="ms-3 block rounded-full bg-current px-2 py-0.5 text-xs font-medium">
            <span className="text-white">{names[i]}</span>
          </span>
        </span>
      ))}
    </div>
  );
}

/** Bars that move as new values arrive. Only runs while it can be seen. Made-up numbers unless you pass `next`. */
export function BentoLiveBars({
  label = "Orders this minute",
  count = 22,
  next,
}: {
  label?: string;
  count?: number;
  next?: () => number;
}) {
  const box = useRef<HTMLDivElement>(null);
  const [values, setValues] = useState(() =>
    Array.from({ length: count }, (_, i) => Math.round(52 + 26 * Math.sin(i / 2.4) + 10 * Math.sin(i * 1.7))),
  );
  const source = useRef(next);
  source.current = next;
  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let timer = 0;
    const tick = () =>
      setValues((v) => [
        ...v.slice(1),
        source.current?.() ?? Math.round(Math.min(96, Math.max(16, v[v.length - 1] + (Math.random() - 0.5) * 46))),
      ]);
    const watch = new IntersectionObserver(([entry]) => {
      window.clearInterval(timer);
      if (entry.isIntersecting) timer = window.setInterval(tick, 1400);
    });
    watch.observe(box.current!);
    return () => {
      watch.disconnect();
      window.clearInterval(timer);
    };
  }, []);
  const top = Math.max(1, ...values);
  return (
    <div ref={box} className="grid h-full w-full grid-rows-[auto_1fr] gap-3 p-5 pb-3">
      <p className="flex items-baseline gap-2">
        <b className="text-2xl font-semibold tabular-nums">
          <Roll>{values[values.length - 1]}</Roll>
        </b>
        <span className="text-[13px] text-muted-foreground">{label}</span>
      </p>
      <div aria-hidden className="flex min-h-24 items-end gap-1">
        {values.map((v, i) => (
          <span
            key={i}
            className={cn(
              "h-full flex-1 origin-bottom rounded-t-sm transition-[scale] duration-500 ease-glide",
              i === values.length - 1 ? "bg-(--chart-1)" : "bg-(--chart-1)/35",
            )}
            style={{ scale: `1 ${v / top}` }}
          />
        ))}
      </div>
    </div>
  );
}

/** One big number. */
export function BentoStat({ value, note }: { value: string; note?: string }) {
  return (
    <div className="px-5 text-center">
      <p className="text-6xl font-semibold tracking-tighter tabular-nums">{value}</p>
      {note && <p className="mt-2 text-sm text-muted-foreground">{note}</p>}
    </div>
  );
}

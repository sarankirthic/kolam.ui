"use client";
import { type CSSProperties, type ReactNode, useEffect, useRef, useState } from "react";
import { TbCircleCheckFilled, TbCircleDashed, TbCircleXFilled, TbLoader2 } from "react-icons/tb";
import { Swap, useFlip } from "@/lib/kolam/motion";
import { cn } from "@/lib/utils";
import { useReducedMotion } from "@/lib/kolam/utils";

export type WorkflowStatus = "queued" | "building" | "deployed" | "failed";
export type WorkflowRun = { id: string; name: string; time: string; status: WorkflowStatus };
export type WorkflowLabels = Partial<Record<WorkflowStatus, string>>;

const statusIcon: Record<WorkflowStatus, ReactNode> = {
  queued: <TbCircleDashed className="animate-[spin_6s_linear_infinite]" />,
  building: <TbLoader2 className="animate-[spin_1s_linear_infinite]" />,
  deployed: <TbCircleCheckFilled />,
  failed: <TbCircleXFilled />,
};
const words: Record<WorkflowStatus, string> = {
  queued: "Queued",
  building: "Building",
  deployed: "Deployed",
  failed: "Failed",
};

const stamp = (ago = 0) =>
  new Date(Date.now() - ago * 6e4).toLocaleString("en-IN", {
    day: "numeric",
    month: "short",
    hour: "numeric",
    minute: "2-digit",
  });
const sample = (n: number, status: WorkflowStatus, ago = 0): WorkflowRun => ({
  id: String(n),
  name: `v2.8.${n}`,
  time: stamp(ago),
  status,
});

/** Sample runs: each beat adds one, and moves the ones before it a step along. Every seventh fails. */
function useSampleRuns(active: boolean, interval: number, keep: number) {
  const next = useRef(42);
  const [runs, setRuns] = useState<WorkflowRun[]>(() => [
    sample(41, "queued"),
    sample(40, "building", 1),
    sample(39, "deployed", 6),
    sample(38, "failed", 14),
    sample(37, "deployed", 31),
    sample(36, "deployed", 52),
  ]);
  useEffect(() => {
    if (!active) return;
    const timer = setInterval(() => {
      if (document.hidden) return;
      const n = next.current++;
      setRuns((all) =>
        [
          sample(n, "queued"),
          ...all.map((r) => {
            if (r.status === "queued") return { ...r, status: "building" as const };
            if (r.status !== "building") return r;
            return { ...r, status: Number(r.id) % 7 === 3 ? ("failed" as const) : ("deployed" as const) };
          }),
        ].slice(0, keep),
      );
    }, interval);
    return () => clearInterval(timer);
  }, [active, interval, keep]);
  return runs;
}

/** Runs moving from queued to deployed, newest on top. Pass `runs` for your own, or leave it out for samples. */
export function WorkflowQueue({
  runs,
  label = "Deployments",
  icon,
  badge,
  color = "#ff5e1f",
  visible = 4,
  fade = true,
  interval = 2200,
  labels,
  className,
}: {
  /** Newest first. */
  runs?: WorkflowRun[];
  label?: string;
  /** The large tile beside the list. */
  icon?: ReactNode;
  /** The small tile on its corner. */
  badge?: ReactNode;
  color?: string;
  /** How many rows to show. */
  visible?: number;
  /** Fades older rows towards the bottom. */
  fade?: boolean;
  /** Milliseconds between sample runs. */
  interval?: number;
  /** Your own words for the statuses. */
  labels?: WorkflowLabels;
  className?: string;
}) {
  const box = useRef<HTMLDivElement>(null);
  const list = useFlip<HTMLOListElement>();
  const reduced = useReducedMotion();
  const [inView, setInView] = useState(false);
  const [held, setHeld] = useState(false);
  const samples = useSampleRuns(!runs && inView && !held && !reduced, interval, visible);
  const rows = (runs ?? samples).slice(0, visible);

  useEffect(() => {
    const seen = new IntersectionObserver(([e]) => setInView(e.isIntersecting));
    seen.observe(box.current!);
    return () => seen.disconnect();
  }, []);

  return (
    <div
      ref={box}
      // Pointing at the samples holds them still, so they can be read.
      onPointerEnter={() => setHeld(true)}
      onPointerLeave={() => setHeld(false)}
      style={{ "--queue": color } as CSSProperties}
      className={cn("@container w-full", className)}
    >
      <div className="flex flex-col gap-5 @md:flex-row">
        {icon && (
          <div className="relative size-15 shrink-0">
            <span
              aria-hidden
              className="grid size-full place-items-center rounded-lg bg-(--queue) bg-linear-to-b from-white/25 to-transparent text-3xl text-white shadow-[inset_0_1px_0_rgb(255_255_255/.35),0_6px_16px_-6px_var(--queue)]"
            >
              {icon}
            </span>
            {badge && (
              <span
                aria-hidden
                className="absolute -end-2.5 -bottom-2.5 grid size-7.5 place-items-center rounded-md bg-foreground text-base text-background ring-3 ring-background"
              >
                {badge}
              </span>
            )}
          </div>
        )}
        <ol
          ref={list}
          aria-label={label}
          className={cn("relative grid min-w-0 flex-1 content-start gap-0.5", fade && "mask-b-from-25% mask-b-to-100%")}
        >
          {rows.map((r) => (
            <li
              key={r.id}
              data-flip={r.id}
              data-status={r.status}
              className={cn(
                "grid min-h-13 grid-cols-[1fr_auto] items-center gap-x-4 rounded-sm px-4 py-2 text-sm font-medium transition-colors duration-260 @md:grid-cols-[1fr_1.4fr_1fr]",
                r.status === "failed"
                  ? "bg-destructive/10 text-destructive"
                  : "bg-[color-mix(in_oklab,var(--queue)_11%,transparent)] text-[color-mix(in_oklab,var(--queue)_74%,var(--foreground))]",
              )}
            >
              <span className="truncate">{r.name}</span>
              <span className="row-start-2 truncate font-normal @md:row-start-auto">{r.time}</span>
              <span className="row-span-2 flex justify-end @md:row-span-1">
                <Swap id={r.status} className="gap-2">
                  {labels?.[r.status] ?? words[r.status]}
                  <span aria-hidden className="text-xl">
                    {statusIcon[r.status]}
                  </span>
                </Swap>
              </span>
            </li>
          ))}
        </ol>
      </div>
    </div>
  );
}

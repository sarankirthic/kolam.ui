"use client";
import { Roll } from "@/lib/kolam/motion";
import { cn } from "@/lib/utils";

export type CricketInnings = {
  team: string;
  runs: number;
  wickets: number;
  /** Legal balls bowled. 112 shows as 18.4 overs. */
  balls: number;
  batters: { name: string; runs: number; balls: number; fours?: number; sixes?: number; out?: string; onStrike?: boolean }[];
};
const overs = (balls: number) => `${Math.floor(balls / 6)}.${balls % 6}`;
const rate = (runs: number, balls: number) => (balls ? ((runs * 6) / balls).toFixed(2) : "0.00");

/** A limited-overs match: both totals, the chase, the last over and who is batting. */
export function CricketScorecard({
  title,
  first,
  second,
  maxOvers = 20,
  thisOver = [],
  live,
  className,
}: {
  /** Such as the ground and the date. */
  title?: string;
  first: CricketInnings;
  /** Leave it out during the first innings. */
  second?: CricketInnings;
  maxOvers?: number;
  /** Each ball so far: "0" to "6", "W", "wd" or "nb". */
  thisOver?: string[];
  live?: boolean;
  className?: string;
}) {
  const now = second ?? first;
  const target = first.runs + 1,
    left = maxOvers * 6 - now.balls,
    need = target - (second?.runs ?? 0);
  const over = !!second && (need <= 0 || left <= 0 || second.wickets >= 10);
  const plural = (n: number, word: string) => `${n} ${word}${n === 1 ? "" : "s"}`;
  const status = !second
    ? `Run rate ${rate(first.runs, first.balls)}`
    : need <= 0
      ? `${second.team} won by ${plural(10 - second.wickets, "wicket")}`
      : over
        ? need === 1
          ? "Match tied"
          : `${first.team} won by ${plural(need - 1, "run")}`
        : `${second.team} need ${plural(need, "run")} from ${plural(left, "ball")}, at ${rate(need, left)} an over`;
  return (
    <section aria-label={`${first.team}${second ? ` against ${second.team}` : ""}`} className={cn("w-full overflow-hidden rounded-xl bg-card text-sm shadow-raised", className)}>
      <div className="flex items-center justify-between gap-4 px-5 pt-4 text-[13px] text-muted-foreground">
        <span>{title}</span>
        {live && !over && (
          <span className="flex items-center gap-1.5 font-medium text-destructive">
            <span aria-hidden className="relative size-2 rounded-full bg-current">
              <span className="absolute inset-0 animate-ping-soft rounded-full bg-current" />
            </span>
            Live
          </span>
        )}
      </div>
      <div className="grid gap-2 px-5 py-3">
        {[first, ...(second ? [second] : [])].map((side) => (
          <div key={side.team} className={cn("flex items-baseline justify-between gap-4", side !== now && "text-muted-foreground")}>
            <span className="text-base font-semibold">{side.team}</span>
            <span className="flex items-baseline gap-2">
              <Roll className="text-2xl font-semibold tracking-tight">{`${side.runs}/${side.wickets}`}</Roll>
              <span className="w-20 text-end text-[13px] text-muted-foreground tabular-nums">{overs(side.balls)} overs</span>
            </span>
          </div>
        ))}
      </div>
      <p role="status" className={cn("px-5 pb-4 font-medium", over && "text-success")}>
        {status}
      </p>
      {thisOver.length > 0 && !over && (
        <div className="flex items-center gap-3 border-t border-border px-5 py-3">
          <span className="text-[13px] text-muted-foreground">This over</span>
          <ol className="flex flex-wrap gap-1.5">
            {thisOver.map((b, i) => (
              <li
                key={i}
                className={cn(
                  "grid h-7 min-w-7 animate-pop place-items-center rounded-full px-1.5 text-xs font-semibold tabular-nums",
                  b === "W" ? "bg-destructive text-destructive-foreground" : b === "4" || b === "6" ? "bg-primary text-primary-foreground" : "bg-secondary",
                )}
              >
                <span aria-hidden>{b === "0" ? "•" : b}</span>
                <span className="sr-only">{{ W: "wicket", wd: "wide", nb: "no ball", "0": "no run" }[b] ?? b}</span>
              </li>
            ))}
          </ol>
        </div>
      )}
      <div className="overflow-x-auto border-t border-border px-5 pb-3">
        <table className="w-full tabular-nums">
          <caption className="sr-only">{now.team} batting</caption>
          <thead className="text-[13px] text-muted-foreground">
            <tr>
              <th className="py-2.5 text-start font-medium">Batting</th>
              {[
                ["R", "Runs"],
                ["B", "Balls"],
                ["4s", "Fours"],
                ["6s", "Sixes"],
                ["SR", "Strike rate"],
              ].map(([short, long]) => (
                <th key={short} className="py-2.5 ps-4 text-end font-medium">
                  <abbr title={long} className="no-underline">
                    {short}
                  </abbr>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {now.batters.map((b) => (
              <tr key={b.name} className="border-t border-border">
                <td className="py-2">
                  <span className={cn(!b.out && "font-medium")}>
                    {b.name}
                    {b.onStrike && !over && <span title="On strike"> *</span>}
                  </span>
                  <span className="block text-xs text-muted-foreground">{b.out ?? "not out"}</span>
                </td>
                <td className="py-2 ps-4 text-end font-semibold">{b.runs}</td>
                <td className="py-2 ps-4 text-end">{b.balls}</td>
                <td className="py-2 ps-4 text-end">{b.fours ?? 0}</td>
                <td className="py-2 ps-4 text-end">{b.sixes ?? 0}</td>
                <td className="py-2 ps-4 text-end">{b.balls ? ((b.runs / b.balls) * 100).toFixed(0) : 0}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}

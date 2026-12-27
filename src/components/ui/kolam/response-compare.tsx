"use client";
import { type ReactNode } from "react";
import { TbCheck } from "react-icons/tb";
import { Button } from "@/components/ui/kolam/button";
import { cn } from "@/lib/utils";
import { useControlled } from "@/lib/kolam/utils";

export type ModelAnswer = {
  id: string;
  /** Hidden until a choice is made when `blind` is set. */
  model: string;
  content: ReactNode;
  /** Such as "1.2 s" or "240 tokens". */
  facts?: string[];
  streaming?: boolean;
};

/** Two or more answers to one prompt, side by side. Pick the better one. */
export function ResponseCompare({
  answers,
  value,
  onValueChange,
  blind,
  tie = true,
  className,
}: {
  answers: ModelAnswer[];
  /** The id of the chosen answer, or "tie". */
  value?: string;
  onValueChange?: (id: string) => void;
  /** Keeps the names back until someone chooses, so the name cannot sway them. */
  blind?: boolean;
  /** Offers "About the same". */
  tie?: boolean;
  className?: string;
}) {
  const [chosen, set] = useControlled(value, "", onValueChange);
  const waiting = answers.some((a) => a.streaming);
  return (
    <div role="group" aria-label="Compare answers" className={cn("@container w-full text-sm", className)}>
      <div className="grid gap-3 @xl:auto-cols-fr @xl:grid-flow-col">
        {answers.map((a, i) => {
          const on = chosen === a.id;
          const secret = blind && !chosen;
          const name = secret ? `Answer ${String.fromCharCode(65 + i)}` : a.model;
          return (
            <section
              key={a.id}
              aria-label={name}
              aria-busy={a.streaming || undefined}
              className={cn("flex min-w-0 flex-col rounded-lg bg-card shadow-raised transition-opacity duration-200", on && "outline-2 outline-primary", chosen && chosen !== "tie" && !on && "opacity-65")}
            >
              <header className="flex min-h-11 items-center justify-between gap-3 border-b border-border px-4">
                <span key={name} className="animate-fade font-medium">
                  {name}
                </span>
                {/* Speed can give a model away, so it waits too. */}
                {!secret && !!a.facts?.length && <span className="animate-fade text-[13px] text-muted-foreground tabular-nums">{a.facts.join(" · ")}</span>}
              </header>
              <div className="flex-1 px-4 py-3.5 leading-6">{a.content}</div>
              <div className="px-3 pb-3">
                <Button variant={on ? "primary" : "secondary"} size="sm" className="w-full" aria-pressed={on} disabled={waiting} onClick={() => set(on ? "" : a.id)}>
                  {on && <TbCheck className="animate-pop" />}
                  {on ? "Your choice" : "This one is better"}
                </Button>
              </div>
            </section>
          );
        })}
      </div>
      {tie && (
        <div className="mt-3 text-center">
          <Button variant={chosen === "tie" ? "secondary" : "ghost"} size="sm" aria-pressed={chosen === "tie"} disabled={waiting} onClick={() => set(chosen === "tie" ? "" : "tie")}>
            About the same
          </Button>
        </div>
      )}
    </div>
  );
}

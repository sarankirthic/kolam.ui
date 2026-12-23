"use client";
import { type ReactNode, useEffect, useState } from "react";
import { Collapsible } from "@/components/ui/kolam/collapsible";
import { Spinner } from "@/components/ui/kolam/spinner";
import { cn } from "@/lib/utils";

export type ReasoningStep = { title: string; detail?: ReactNode };
/** Open while thinking, then folds to one line that says how long it took. */
export function ReasoningSteps({
  steps,
  thinking,
  seconds,
  className,
}: {
  steps: ReasoningStep[];
  thinking?: boolean;
  seconds?: number;
  className?: string;
}) {
  const [open, setOpen] = useState(!!thinking);
  useEffect(() => setOpen(!!thinking), [thinking]);
  return (
    <Collapsible
      open={open}
      onOpenChange={setOpen}
      className={className}
      triggerClassName="w-auto justify-start text-muted-foreground"
      trigger={
        thinking ? (
          <span key="t" className="flex animate-rise items-center gap-2">
            <Spinner size={14} label="Thinking" />
            <span className="text-shimmer">{steps[steps.length - 1]?.title ?? "Thinking"}</span>
          </span>
        ) : (
          <span key="d" className="inline-block animate-rise">
            Thought for {seconds ?? steps.length} seconds
          </span>
        )
      }
    >
      <ol className="relative ms-1.5 mt-3 before:absolute before:inset-y-2 before:start-0 before:w-px before:origin-top before:animate-[grow-y_.27s_var(--ease-glide)] before:bg-border">
        {steps.map((s, i) => (
          <li key={i} className="relative animate-rise ps-5 pb-4 text-sm last:pb-1">
            <span
              aria-hidden
              className={cn(
                "absolute -start-1 top-1.5 size-[9px] animate-pop rounded-full transition-colors duration-240",
                thinking && i === steps.length - 1
                  ? "bg-highlight shadow-[0_0_0_4px_color-mix(in_srgb,var(--highlight)_25%,transparent)]"
                  : "bg-primary",
              )}
            />
            <p className="font-medium">{s.title}</p>
            {s.detail && <div className="mt-0.5 text-muted-foreground">{s.detail}</div>}
          </li>
        ))}
      </ol>
    </Collapsible>
  );
}

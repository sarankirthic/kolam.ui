"use client";
import { TbCheck, TbExclamationMark } from "react-icons/tb";
import { Swap } from "@/lib/kolam/motion";
import { cn } from "@/lib/utils";

export type Step = { id: string; label: string; description?: string; error?: boolean };

/** Where someone is in a set of steps. Finished ones can be opened again. */
export function Stepper({
  steps,
  current,
  onStepChange,
  vertical,
  label = "Progress",
  className,
}: {
  steps: Step[];
  /** Index of the current step. Use the number of steps when all are done. */
  current: number;
  /** Makes finished steps clickable. */
  onStepChange?: (index: number) => void;
  vertical?: boolean;
  label?: string;
  className?: string;
}) {
  return (
    <nav aria-label={label} className={cn("w-full", className)}>
      <ol className={cn("flex text-sm", vertical && "flex-col")}>
        {steps.map((s, i) => {
          const done = i < current,
            now = i === current,
            open = done && !!onStepChange;
          const Tag = open ? "button" : "span";
          return (
            <li
              key={s.id}
              aria-current={now ? "step" : undefined}
              className={cn("relative flex-1", vertical ? "pb-7 last:pb-0" : "min-w-0")}
            >
              {i < steps.length - 1 && (
                <span
                  aria-hidden
                  className={cn(
                    "absolute overflow-hidden rounded-full bg-input/60",
                    vertical ? "start-4 top-10 bottom-2 w-0.5 -translate-x-1/2 rtl:translate-x-1/2" : "start-[calc(50%+1.5rem)] end-[calc(-50%+1.5rem)] top-4 h-0.5 -translate-y-1/2",
                  )}
                >
                  <span
                    className={cn(
                      "block size-full bg-primary transition-[scale] duration-300 ease-glide",
                      vertical ? "origin-top" : "origin-left rtl:origin-right",
                      !done && (vertical ? "scale-y-0" : "scale-x-0"),
                    )}
                  />
                </span>
              )}
              <Tag
                {...(open && { type: "button" as const, onClick: () => onStepChange(i) })}
                className={cn(
                  "group/step flex w-full gap-3 rounded-md",
                  vertical ? "items-start text-start" : "flex-col items-center gap-2 px-1 text-center",
                )}
              >
                <span
                  aria-hidden
                  className={cn(
                    "relative grid size-8 shrink-0 place-items-center rounded-full text-[13px] font-semibold tabular-nums transition-[background-color,color,box-shadow] duration-260",
                    s.error
                      ? "bg-destructive/15 text-destructive"
                      : done
                        ? "bg-primary text-primary-foreground group-hover/step:bg-primary/85"
                        : now
                          ? "bg-card text-foreground shadow-[inset_0_0_0_2px_var(--primary)]"
                          : "bg-secondary text-muted-foreground",
                  )}
                >
                  <Swap id={s.error ? "error" : done ? "done" : i}>
                    {s.error ? <TbExclamationMark /> : done ? <TbCheck /> : i + 1}
                  </Swap>
                </span>
                <span className={cn("min-w-0", vertical && "pt-1.5")}>
                  <span className={cn("block font-medium transition-colors duration-200", !done && !now && "text-muted-foreground")}>
                    {s.label}
                    <span className="sr-only">{s.error ? ", needs attention" : done ? ", done" : ""}</span>
                  </span>
                  {s.description && (
                    <span className={cn("text-[13px] text-muted-foreground", !vertical && "hidden sm:block")}>
                      {s.description}
                    </span>
                  )}
                </span>
              </Tag>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}

"use client";
import { useRef, useState } from "react";
import { TbCircleCheck } from "react-icons/tb";
import { Button } from "@/components/ui/kolam/button";
import { leave, Roll, useFlip } from "@/lib/kolam/motion";
import { cn } from "@/lib/utils";

export type DocEdit = { id: string; find: string; replace: string; reason: string };
/** Suggested edits shown in place. Accept or reject each one, or take them all. */
export function DocumentAgent({
  title,
  text,
  edits,
  onDone,
  className,
}: {
  title: string;
  text: string;
  edits: DocEdit[];
  onDone?: (text: string) => void;
  className?: string;
}) {
  const [choice, setChoice] = useState<Record<string, boolean>>({});
  const [focus, setFocus] = useState(edits[0]?.id);
  const list = useFlip<HTMLUListElement>();
  const usable = edits.filter((e) => text.includes(e.find)),
    open = usable.filter((e) => choice[e.id] === undefined);
  const latest = useRef(choice);
  const decide = (c: Record<string, boolean>) => {
    const next = { ...latest.current, ...c };
    latest.current = next;
    setChoice(next);
    const left = usable.filter((e) => next[e.id] === undefined);
    setFocus(left[0]?.id);
    if (!left.length) onDone?.(usable.reduce((t, e) => (next[e.id] ? t.replace(e.find, () => e.replace) : t), text));
  };
  let parts: (string | DocEdit)[] = [text];
  for (const e of usable) {
    const i = parts.findIndex((p) => typeof p === "string" && p.includes(e.find));
    if (i < 0) continue;
    const p = parts[i] as string,
      k = p.indexOf(e.find);
    parts = [...parts.slice(0, i), p.slice(0, k), e, p.slice(k + e.find.length), ...parts.slice(i + 1)];
  }
  return (
    <div
      className={cn("grid w-full overflow-hidden rounded-lg bg-card shadow-raised md:grid-cols-[1fr_16rem]", className)}
    >
      <article className="p-6">
        <h4 className="mb-3 text-lg font-semibold">{title}</h4>
        <p className="max-w-[65ch] text-[15px] leading-7 whitespace-pre-wrap">
          {parts.map((p, i) =>
            typeof p === "string" ? (
              p
            ) : choice[p.id] === undefined ? (
              <span
                key={i}
                onClick={() => setFocus(p.id)}
                className={cn(
                  "cursor-pointer rounded-xs bg-[linear-gradient(color-mix(in_srgb,var(--highlight)_26%,transparent),color-mix(in_srgb,var(--highlight)_26%,transparent))] bg-no-repeat box-decoration-clone px-0.5 transition-[background-size] duration-240 ease-glide",
                  focus === p.id ? "bg-[length:100%_100%]" : "bg-[length:0%_100%]",
                )}
              >
                <del className="text-destructive">{p.find}</del>{" "}
                <ins className="text-success decoration-success/50">{p.replace}</ins>
              </span>
            ) : (
              <span key={i} className={choice[p.id] ? "animate-[settle_.8s_ease-out] rounded-xs" : "animate-fade"}>
                {choice[p.id] ? p.replace : p.find}
              </span>
            ),
          )}
        </p>
      </article>
      <aside
        aria-label="Suggested edits"
        className="border-t border-border bg-muted/50 p-3 text-sm md:border-s md:border-t-0"
      >
        <div className="mb-2 flex h-8 items-center justify-between">
          <b aria-live="polite" className="font-medium">
            {open.length ? (
              <>
                <Roll>{open.length}</Roll> suggested edits
              </>
            ) : (
              <span className="flex animate-rise items-center gap-2">
                <TbCircleCheck className="animate-pop text-success" />
                All edits reviewed
              </span>
            )}
          </b>
          {open.length > 1 && (
            <Button variant="ghost" size="sm" onClick={() => decide(Object.fromEntries(open.map((e) => [e.id, true])))}>
              Accept all
            </Button>
          )}
        </div>
        <ul ref={list} className="relative grid gap-2">
          {open.map((e) => (
            <li
              key={e.id}
              data-flip={e.id}
              onPointerEnter={() => setFocus(e.id)}
              className={cn(
                "rounded-md bg-card p-3 transition-[box-shadow] duration-200",
                focus === e.id ? "shadow-[0_0_0_1.5px_var(--highlight)]" : "shadow-raised",
              )}
            >
              <p className="font-medium">{e.replace || "Remove text"}</p>
              <p className="mt-0.5 text-[13px] text-muted-foreground">{e.reason}</p>
              <div className="mt-2 flex gap-1.5">
                <Button
                  size="sm"
                  className="h-7"
                  onClick={(ev) => leave(ev.currentTarget.closest("li"), () => decide({ [e.id]: true }))}
                >
                  Accept
                </Button>
                <Button
                  size="sm"
                  variant="ghost"
                  className="h-7"
                  onClick={(ev) => leave(ev.currentTarget.closest("li"), () => decide({ [e.id]: false }))}
                >
                  Reject
                </Button>
              </div>
            </li>
          ))}
        </ul>
      </aside>
    </div>
  );
}

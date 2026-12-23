"use client";
import { useState } from "react";
import { TbArrowDown, TbArrowUp, TbCheck, TbPlus, TbX } from "react-icons/tb";
import { Badge } from "@/components/ui/kolam/badge";
import { Button } from "@/components/ui/kolam/button";
import { Card } from "@/components/ui/kolam/card";
import { leave, Swap, useFlip } from "@/lib/kolam/motion";

/** Shows a plan before any work starts. Steps can be edited, removed or reordered. */
export function PlanCard({
  title,
  summary,
  steps,
  onApprove,
  onReject,
  className,
}: {
  title: string;
  summary?: string;
  steps: string[];
  onApprove?: (steps: string[]) => void;
  onReject?: () => void;
  className?: string;
}) {
  const [items, setItems] = useState(() => steps.map((text, id) => ({ id, text })));
  const [state, setState] = useState<"review" | "approved" | "rejected">("review");
  const list = useFlip<HTMLOListElement>();
  const live = state === "review";
  const swap = (i: number, j: number) => {
    const n = [...items];
    [n[i], n[j]] = [n[j], n[i]];
    setItems(n);
  };
  return (
    <Card
      title={title}
      description={summary}
      action={
        !live && (
          <span className="animate-pop">
            <Badge tone={state === "approved" ? "success" : "error"}>
              {state === "approved" ? "Approved" : "Rejected"}
            </Badge>
          </span>
        )
      }
      className={className}
      footer={
        live && (
          <>
            <Button
              variant="ghost"
              onClick={() => {
                setState("rejected");
                onReject?.();
              }}
            >
              Reject
            </Button>
            <Button
              disabled={!items.length}
              onClick={() => {
                setState("approved");
                onApprove?.(items.map((s) => s.text));
              }}
            >
              Approve plan
            </Button>
          </>
        )
      }
    >
      <ol ref={list} className="relative grid gap-1">
        {items.map((s, i) => (
          <li key={s.id} data-flip={s.id} className="group flex items-center gap-2 text-sm">
            <span className="grid size-6 shrink-0 place-items-center rounded-full bg-secondary text-xs font-semibold text-secondary-foreground tabular-nums">
              <Swap id={state === "approved" ? "ok" : i}>
                {state === "approved" ? <TbCheck className="text-success" /> : i + 1}
              </Swap>
            </span>
            <input
              aria-label={`Step ${i + 1}`}
              value={s.text}
              readOnly={!live}
              onChange={(e) => setItems(items.map((x) => (x.id === s.id ? { ...x, text: e.target.value } : x)))}
              className="h-9 min-w-0 flex-1 rounded-md bg-transparent px-2 read-only:pointer-events-none hover:bg-muted"
            />
            {live && (
              <span className="flex text-muted-foreground">
                <button
                  type="button"
                  aria-label={`Move step ${i + 1} up`}
                  disabled={!i}
                  onClick={() => swap(i, i - 1)}
                  className="rounded-sm p-1 transition-[scale,background-color] duration-220 hover:bg-muted active:scale-97 disabled:opacity-30"
                >
                  <TbArrowUp />
                </button>
                <button
                  type="button"
                  aria-label={`Move step ${i + 1} down`}
                  disabled={i === items.length - 1}
                  onClick={() => swap(i, i + 1)}
                  className="rounded-sm p-1 transition-[scale,background-color] duration-220 hover:bg-muted active:scale-97 disabled:opacity-30"
                >
                  <TbArrowDown />
                </button>
                <button
                  type="button"
                  aria-label={`Remove step ${i + 1}`}
                  onClick={(e) =>
                    leave(e.currentTarget.closest("li"), () => setItems((old) => old.filter((x) => x.id !== s.id)))
                  }
                  className="rounded-sm p-1 transition-[scale,background-color] duration-220 hover:bg-muted active:scale-97"
                >
                  <TbX />
                </button>
              </span>
            )}
          </li>
        ))}
      </ol>
      {live && (
        <Button
          variant="ghost"
          size="sm"
          className="mt-1"
          onClick={() => setItems([...items, { id: Math.max(-1, ...items.map((s) => s.id)) + 1, text: "" }])}
        >
          <TbPlus />
          Add step
        </Button>
      )}
    </Card>
  );
}

"use client";
import { useEffect, useRef, useState } from "react";
import { TbCircleCheck, TbSend } from "react-icons/tb";
import { Button } from "@/components/ui/kolam/button";
import { TagInput } from "@/components/ui/kolam/tag-input";
import { Textarea } from "@/components/ui/kolam/textarea";
import { ToggleGroup } from "@/components/ui/kolam/toggle-group";
import { cn } from "@/lib/utils";

export type Draft = { to: string[]; subject: string; body: string };
/** An email the assistant drafted. Switch versions, edit freely, then send with a few seconds to undo. */
export function Composer({
  drafts,
  onSend,
  undoSeconds = 5,
  className,
}: {
  drafts: { label: string; draft: Draft }[];
  onSend?: (d: Draft) => void;
  undoSeconds?: number;
  className?: string;
}) {
  const [at, setAt] = useState(0);
  const [items, setItems] = useState(() => drafts.map((d) => d.draft));
  const [state, setState] = useState<"edit" | "sending" | "sent">("edit");
  const d = items[at];
  const patch = (p: Partial<Draft>) => setItems(items.map((x, i) => (i === at ? { ...x, ...p } : x)));
  const send = useRef(onSend);
  send.current = onSend;
  useEffect(() => {
    if (state !== "sending") return;
    const t = window.setTimeout(() => {
      setState("sent");
      send.current?.(d);
    }, undoSeconds * 1000);
    return () => window.clearTimeout(t);
  }, [state]);
  return (
    <div className={cn("w-full overflow-hidden rounded-lg bg-card shadow-raised text-sm", className)}>
      {drafts.length > 1 && (
        <div className="border-b border-border p-2">
          <ToggleGroup
            label="Draft version"
            options={drafts.map((x, i) => ({ value: String(i), label: x.label }))}
            value={[String(at)]}
            onValueChange={([v]) => setAt(+v)}
            className="bg-transparent shadow-none"
          />
        </div>
      )}
      <fieldset
        disabled={state !== "edit"}
        className={cn(
          "transition-opacity duration-260 ease-glide",
          state === "sending" && "opacity-55",
          state === "sent" && "opacity-40",
        )}
      >
        <div className="flex items-center gap-2 border-b border-border px-4">
          <span className="text-muted-foreground">To</span>
          <TagInput
            key={at}
            label="Recipients"
            value={d.to}
            onValueChange={(to) => patch({ to })}
            className="border-0 bg-transparent shadow-none!"
          />
        </div>
        <label className="flex items-center gap-2 border-b border-border px-4">
          <span className="text-muted-foreground">Subject</span>
          <input
            value={d.subject}
            onChange={(e) => patch({ subject: e.target.value })}
            className="h-11 flex-1 bg-transparent px-1.5 font-medium outline-none"
          />
        </label>
        <Textarea
          key={`m${at}`}
          aria-label="Message"
          minRows={6}
          maxRows={16}
          value={d.body}
          onChange={(e) => patch({ body: e.target.value })}
          className="rounded-none border-0 bg-transparent px-4 py-3 leading-6 shadow-none! outline-none animate-rise"
        />
      </fieldset>
      <div aria-live="polite" className="flex h-14 items-center gap-3 border-t border-border px-4">
        {state === "edit" && (
          <Button disabled={!d.to.length} onClick={() => setState("sending")}>
            <TbSend />
            Send
          </Button>
        )}
        {state === "sending" && (
          <>
            <svg width="22" height="22" viewBox="0 0 24 24" className="-rotate-90 animate-pop" aria-hidden>
              <circle cx="12" cy="12" r="9" fill="none" stroke="var(--border)" strokeWidth="2.5" />
              <circle
                cx="12"
                cy="12"
                r="9"
                fill="none"
                stroke="var(--ring)"
                strokeWidth="2.5"
                strokeLinecap="round"
                pathLength={1}
                strokeDasharray="1 1"
                style={{ animation: `draw ${undoSeconds}s linear both` }}
              />
            </svg>
            <span className="animate-rise">Sending</span>
            <Button variant="outline" size="sm" onClick={() => setState("edit")}>
              Undo
            </Button>
          </>
        )}
        {state === "sent" && (
          <span className="flex animate-rise items-center gap-2 font-medium">
            <TbCircleCheck className="animate-pop text-success" />
            Sent to {d.to.join(", ")}
          </span>
        )}
      </div>
    </div>
  );
}

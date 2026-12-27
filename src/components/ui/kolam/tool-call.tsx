"use client";
import { type ReactNode, useId, useState } from "react";
import { TbAlertCircle, TbCheck, TbChevronDown, TbTool } from "react-icons/tb";
import { Button } from "@/components/ui/kolam/button";
import { CodeLines } from "@/components/ui/kolam/code-block";
import { Spinner } from "@/components/ui/kolam/spinner";
import { Swap } from "@/lib/kolam/motion";
import { cn } from "@/lib/utils";

export type ToolStatus = "running" | "done" | "failed";
const words: Record<ToolStatus, string> = { running: "Running", done: "Done", failed: "Failed" };

const asText = (v: unknown) => (typeof v === "string" ? v : (JSON.stringify(v, null, 2) ?? String(v)));

/** One tool an agent used: what went in, what came out and how it went. */
export function ToolCall({
  name,
  summary,
  icon = <TbTool />,
  status,
  input,
  output,
  error,
  ms,
  onRetry,
  defaultOpen = false,
  className,
}: {
  name: string;
  /** A few words on what it did, shown beside the name. */
  summary?: string;
  icon?: ReactNode;
  status: ToolStatus;
  /** Text, or any value that can be shown as JSON. */
  input?: unknown;
  output?: unknown;
  error?: string;
  /** How long it took, in milliseconds. */
  ms?: number;
  onRetry?: () => void;
  defaultOpen?: boolean;
  className?: string;
}) {
  const id = useId();
  const [open, setOpen] = useState(defaultOpen);
  return (
    <div className={cn("w-full overflow-hidden rounded-lg bg-card text-sm shadow-raised", className)}>
      <button
        type="button"
        aria-expanded={open}
        aria-controls={id}
        onClick={() => setOpen(!open)}
        className="flex w-full items-center gap-2.5 px-3.5 py-2.5 text-start -outline-offset-2! transition-colors duration-200 hover:bg-muted/60"
      >
        <span aria-hidden className="text-base text-muted-foreground">
          {icon}
        </span>
        <span className="shrink-0 font-mono text-[13px] font-medium">{name}</span>
        <span className="min-w-0 flex-1 truncate text-muted-foreground">{summary}</span>
        {ms !== undefined && status !== "running" && (
          <span className="text-xs text-muted-foreground tabular-nums">
            {ms < 1000 ? `${ms} ms` : `${(ms / 1000).toFixed(1)} s`}
          </span>
        )}
        <Swap id={status}>
          {status === "running" ? (
            <Spinner size={15} label={words.running} />
          ) : status === "done" ? (
            <TbCheck role="img" aria-label={words.done} className="text-base text-success" />
          ) : (
            <TbAlertCircle role="img" aria-label={words.failed} className="text-base text-destructive" />
          )}
        </Swap>
        <TbChevronDown
          aria-hidden
          className={cn("text-muted-foreground transition-[rotate] duration-220 ease-spring", open && "rotate-180")}
        />
      </button>
      <div
        id={id}
        inert={!open}
        className={cn(
          "grid transition-[grid-template-rows,opacity] duration-240 ease-glide",
          open ? "grid-rows-[1fr]" : "grid-rows-[0fr] opacity-0",
        )}
      >
        <div className="min-h-0 overflow-hidden">
          {[
            ["Input", input],
            ["Result", output],
          ].map(
            ([title, body]) =>
              body !== undefined && (
                <section key={title as string} className="border-t border-border pt-2.5">
                  <h4 className="px-4 text-xs font-medium text-muted-foreground">{title as string}</h4>
                  <CodeLines code={asText(body)} lines={false} label={`${title} of ${name}`} className="max-h-60 py-2" />
                </section>
              ),
          )}
          {status === "running" && output === undefined && (
            <p className="text-shimmer w-fit px-4 pb-3 text-[13px]">Waiting for a result</p>
          )}
        </div>
      </div>
      {status === "failed" && (error || onRetry) && (
        <div role="alert" className="flex animate-rise items-center gap-3 border-t border-border px-3.5 py-2 text-[13px]">
          <span className="flex-1 text-destructive">{error}</span>
          {onRetry && (
            <Button variant="ghost" size="sm" onClick={onRetry}>
              Try again
            </Button>
          )}
        </div>
      )}
    </div>
  );
}

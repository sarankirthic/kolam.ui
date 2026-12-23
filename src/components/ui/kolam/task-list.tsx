"use client";
import { type ReactNode } from "react";
import { TbCircle, TbCircleCheck, TbCircleX } from "react-icons/tb";
import { Button } from "@/components/ui/kolam/button";
import { Progress } from "@/components/ui/kolam/progress";
import { Spinner } from "@/components/ui/kolam/spinner";
import { Roll } from "@/lib/kolam/motion";
import { cn } from "@/lib/utils";

export type AgentTask = {
  id: string;
  title: string;
  status: "pending" | "running" | "done" | "failed";
  note?: string;
  children?: AgentTask[];
};
const taskIcon = {
  pending: <TbCircle className="text-input" />,
  running: <Spinner size={16} label="Running" className="text-primary" />,
  done: <TbCircleCheck className="text-success" />,
  failed: <TbCircleX className="text-destructive" />,
};
export function TaskList({
  title,
  tasks,
  onRetry,
  className,
}: {
  title: string;
  tasks: AgentTask[];
  onRetry?: (id: string) => void;
  className?: string;
}) {
  const flat = tasks.flatMap((t) => t.children ?? [t]),
    done = flat.filter((t) => t.status === "done").length;
  const row = (t: AgentTask): ReactNode => (
    <li key={t.id}>
      <div className="flex items-start gap-2.5 py-1.5 text-sm">
        <span className="mt-0.5 text-base">
          <span key={t.status} className="inline-flex animate-swap">
            {taskIcon[t.status]}
          </span>
        </span>
        <span className="sr-only">{t.status}: </span>
        <span className="min-w-0 flex-1">
          <span
            className={cn(
              "bg-[linear-gradient(currentColor,currentColor)] bg-[position:0_55%] bg-no-repeat transition-[background-size,color] duration-260 ease-glide",
              t.status === "done" ? "bg-[length:100%_1px] text-muted-foreground" : "bg-[length:0%_1px]",
            )}
          >
            {t.status === "running" ? <span className="text-shimmer font-medium">{t.title}</span> : t.title}
          </span>
          {t.note && (
            <span
              className={cn("block text-[13px] text-muted-foreground", t.status === "failed" && "text-destructive")}
            >
              {t.note}
            </span>
          )}
        </span>
        {t.status === "failed" && onRetry && (
          <Button variant="outline" size="sm" className="h-7" onClick={() => onRetry(t.id)}>
            Retry
          </Button>
        )}
      </div>
      {t.children && <ul className="ms-2 border-s border-border ps-4">{t.children.map(row)}</ul>}
    </li>
  );
  return (
    <section aria-label={title} className={cn("w-full rounded-lg bg-card shadow-raised p-4", className)}>
      <Progress label={title} value={done} max={flat.length} showValue={false} />
      <p aria-live="polite" className="mt-1.5 text-[13px] text-muted-foreground">
        <Roll>{done}</Roll> of {flat.length} done
      </p>
      <ul className="stagger mt-2">{tasks.map(row)}</ul>
    </section>
  );
}

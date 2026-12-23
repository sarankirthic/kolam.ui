"use client";
import { type ReactNode, useState } from "react";
import { TbCheck, TbCopy, TbRefresh, TbThumbDown, TbThumbUp } from "react-icons/tb";
import { Tooltip } from "@/components/ui/kolam/tooltip";
import { Swap } from "@/lib/kolam/motion";
import { cn } from "@/lib/utils";
import { useCopy } from "@/lib/kolam/utils";

export function Message({
  from,
  name,
  children,
  time,
  copyText,
  onRetry,
  onFeedback,
  className,
}: {
  from: "user" | "assistant";
  name?: string;
  children: ReactNode;
  time?: string;
  copyText?: string;
  onRetry?: () => void;
  onFeedback?: (good: boolean) => void;
  className?: string;
}) {
  const [copied, copy] = useCopy();
  const [vote, setVote] = useState<boolean | null>(null);
  if (from === "user")
    return (
      <div
        className={cn(
          "ms-auto max-w-[85%] origin-bottom-right animate-pop rounded-xl rounded-ee-xs bg-secondary px-4 py-2.5 text-sm leading-6 text-secondary-foreground",
          className,
        )}
      >
        <span className="sr-only">You said: </span>
        {children}
      </div>
    );
  const act = (label: string, icon: ReactNode, run: () => void, on?: boolean) => (
    <Tooltip content={label}>
      <button
        type="button"
        aria-label={label}
        aria-pressed={on}
        onClick={run}
        className={cn(
          "rounded-sm p-1.5 text-muted-foreground transition-[scale,color,background-color] duration-200 ease-spring hover:bg-muted hover:text-foreground active:scale-97",
          on && "text-primary",
        )}
      >
        <Swap id={`${label}${on}`}>{icon}</Swap>
      </button>
    </Tooltip>
  );
  return (
    <article className={cn("grid w-full animate-rise gap-1.5 text-sm leading-6", className)}>
      {name && (
        <p className="flex items-baseline gap-2 font-semibold">
          {name}
          {time && <time className="text-xs font-normal text-muted-foreground">{time}</time>}
        </p>
      )}
      <div className="grid gap-3">{children}</div>
      {(copyText || onRetry || onFeedback) && (
        <div className="-ms-1.5 flex">
          {copyText && act(copied ? "Copied" : "Copy", copied ? <TbCheck /> : <TbCopy />, () => copy(copyText))}
          {onRetry && act("Try again", <TbRefresh />, onRetry)}
          {onFeedback && (
            <>
              {act(
                "Good answer",
                <TbThumbUp />,
                () => {
                  setVote(true);
                  onFeedback(true);
                },
                vote === true,
              )}
              {act(
                "Bad answer",
                <TbThumbDown />,
                () => {
                  setVote(false);
                  onFeedback(false);
                },
                vote === false,
              )}
            </>
          )}
        </div>
      )}
    </article>
  );
}

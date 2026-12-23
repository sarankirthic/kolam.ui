"use client";
import { type ReactNode, useState } from "react";
import { TbX } from "react-icons/tb";
import { Button } from "@/components/ui/kolam/button";
import { cn } from "@/lib/utils";

/** Always labelled as an ad. Dismissing asks why, then steps out of the way. */
export function Advertisement({
  sponsor,
  title,
  body,
  image,
  cta,
  href,
  reasons = ["Not relevant", "Seen too often", "Covers the page"],
  onDismiss,
  className,
}: {
  sponsor: string;
  title: string;
  body: string;
  image?: ReactNode;
  cta: string;
  href: string;
  reasons?: string[];
  onDismiss?: (reason: string) => void;
  className?: string;
}) {
  const [state, setState] = useState<"open" | "asking" | "closed">("open");
  if (state === "closed")
    return (
      <p role="status" className="animate-rise text-sm text-muted-foreground">
        Ad hidden. Thanks for telling us.
      </p>
    );
  return (
    <aside
      aria-label={`Ad from ${sponsor}`}
      className={cn(
        "group relative flex w-full max-w-lg animate-rise overflow-hidden rounded-lg bg-card shadow-raised",
        className,
      )}
    >
      {state === "asking" ? (
        <div className="grid w-full animate-next gap-3 p-4 text-sm">
          <p className="font-medium">Why hide this ad?</p>
          <div className="flex flex-wrap gap-2">
            {reasons.map((r) => (
              <Button
                key={r}
                size="sm"
                variant="outline"
                onClick={() => {
                  setState("closed");
                  onDismiss?.(r);
                }}
              >
                {r}
              </Button>
            ))}
          </div>
          <button
            type="button"
            className="justify-self-start text-[13px] text-primary"
            onClick={() => setState("open")}
          >
            Keep it
          </button>
        </div>
      ) : (
        <>
          {image && (
            <div className="w-36 shrink-0 self-stretch overflow-hidden [&>*]:size-full [&>*]:object-cover [&>*]:transition-[scale] [&>*]:duration-320 [&>*]:ease-glide group-hover:[&>*]:scale-104">
              {image}
            </div>
          )}
          <div className="grid flex-1 animate-fade content-start gap-1 p-4 pe-9 text-sm">
            <span className="text-xs text-muted-foreground">Ad from {sponsor}</span>
            <p className="font-semibold">{title}</p>
            <p className="text-muted-foreground">{body}</p>
            <a
              href={href}
              rel="sponsored noopener"
              className="mt-2 justify-self-start font-medium text-primary underline underline-offset-4"
            >
              {cta}
            </a>
          </div>
          <button
            type="button"
            aria-label="Hide ad"
            onClick={() => setState("asking")}
            className="absolute end-2 top-2 rounded p-1.5 text-muted-foreground hover:bg-muted"
          >
            <TbX size={14} />
          </button>
        </>
      )}
    </aside>
  );
}

"use client";
import { type ReactNode } from "react";
import { cn } from "@/lib/utils";

const badgeTones = {
  neutral: "bg-muted text-muted-foreground",
  primary: "bg-secondary text-secondary-foreground",
  success: "bg-success/12 text-success",
  warning: "bg-highlight/25 text-warning",
  error: "bg-destructive/12 text-destructive",
  outline: "border border-input text-foreground",
};
export type BadgeTone = keyof typeof badgeTones;
export function Badge({
  tone = "neutral",
  dot,
  className,
  children,
}: {
  tone?: BadgeTone;
  dot?: boolean;
  className?: string;
  children: ReactNode;
}) {
  return (
    <span
      className={cn(
        "inline-flex h-5.5 transition-colors duration-200 items-center gap-1.5 rounded-full px-2.5 text-xs font-medium whitespace-nowrap",
        badgeTones[tone],
        className,
      )}
    >
      {dot && (
        <span className="relative size-1.5 rounded-full bg-current before:absolute before:inset-0 before:animate-ping-soft before:rounded-full before:bg-current" />
      )}
      <span
        key={typeof children === "string" ? children : undefined}
        className="inline-flex animate-fade items-center gap-1"
      >
        {children}
      </span>
    </span>
  );
}

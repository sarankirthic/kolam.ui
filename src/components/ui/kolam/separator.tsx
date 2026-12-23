"use client";
import { type ReactNode } from "react";
import { cn } from "@/lib/utils";

export function Separator({
  vertical,
  label,
  className,
}: {
  vertical?: boolean;
  label?: ReactNode;
  className?: string;
}) {
  if (label)
    return (
      <div
        role="separator"
        className={cn(
          "flex w-full items-center gap-3 text-[13px] text-muted-foreground before:h-px before:flex-1 before:origin-right before:animate-[grow-x_.36s_var(--ease-glide)] before:bg-border after:h-px after:flex-1 after:origin-left after:animate-[grow-x_.36s_var(--ease-glide)] after:bg-border",
          className,
        )}
      >
        {label}
      </div>
    );
  return (
    <div
      role="separator"
      aria-orientation={vertical ? "vertical" : "horizontal"}
      className={cn(
        "shrink-0 bg-border",
        vertical
          ? "w-px animate-[grow-y_.27s_var(--ease-glide)] self-stretch"
          : "h-px w-full animate-[grow-x_.36s_var(--ease-glide)]",
        className,
      )}
    />
  );
}

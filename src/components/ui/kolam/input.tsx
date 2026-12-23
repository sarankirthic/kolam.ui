"use client";
import { type ComponentProps, type ReactNode } from "react";
import { cn } from "@/lib/utils";

export const fieldClass =
  "w-full rounded-md border border-border bg-field text-sm text-foreground transition-[border-color,box-shadow,background-color] duration-220 placeholder:text-muted-foreground hover:border-input focus-visible:border-ring focus-visible:shadow-[0_0_0_4px_color-mix(in_srgb,var(--ring)_24%,transparent)] focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-50 aria-invalid:animate-shake aria-invalid:border-destructive";

export function Input({
  start,
  end,
  className,
  ...props
}: ComponentProps<"input"> & { start?: ReactNode; end?: ReactNode }) {
  const input = (
    <input className={cn(fieldClass, "h-9 px-3", !!start && "pl-9", !!end && "pr-9", className)} {...props} />
  );
  if (!start && !end) return input;
  return (
    <span className="group relative flex w-full items-center text-muted-foreground">
      {start && (
        <span className="pointer-events-none absolute left-3 z-1 transition-[color,scale] duration-200 ease-spring group-focus-within:scale-105 group-focus-within:text-foreground">
          {start}
        </span>
      )}
      {input}
      {end && <span className="absolute right-2 flex items-center">{end}</span>}
    </span>
  );
}

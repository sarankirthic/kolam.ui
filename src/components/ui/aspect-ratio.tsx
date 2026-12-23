"use client";
import { type ComponentProps } from "react";
import { cn } from "@/lib/utils";

/** Give it a fixed height and `w-auto` to have it widen instead of growing taller. */
export function AspectRatio({
  ratio = 16 / 9,
  className,
  style,
  ...props
}: ComponentProps<"div"> & { ratio?: number }) {
  return (
    <div
      className={cn(
        "w-full overflow-hidden rounded-lg transition-[aspect-ratio] duration-450 ease-glide [&>img]:size-full [&>img]:object-cover",
        className,
      )}
      style={{ aspectRatio: ratio, ...style }}
      {...props}
    />
  );
}

"use client";
import { type ReactNode } from "react";
import { useInView } from "@/lib/kolam/motion";
import { cn } from "@/lib/utils";

/** Hand-drawn emphasis inside a sentence. */
export function Marker({
  kind = "highlight",
  color,
  children,
}: {
  kind?: "highlight" | "underline" | "circle" | "strike";
  color?: string;
  children: ReactNode;
}) {
  const [ref, seen] = useInView<HTMLElement>();
  const c =
    color ??
    (kind === "highlight"
      ? "color-mix(in srgb, var(--highlight) 50%, transparent)"
      : kind === "strike"
        ? "var(--destructive)"
        : "var(--highlight)");
  const d =
    kind === "highlight"
      ? ""
      : {
          underline: "M1 93 C28 87 60 97 99 90",
          strike: "M0 55 C30 48 65 60 100 51",
          circle: "M58 4 C18 0 1 24 2 52 C3 84 32 98 60 95 C88 92 100 70 98 44 C96 16 70 5 34 9",
        }[kind];
  return (
    <mark ref={ref} className="relative isolate inline-block bg-transparent px-1 text-inherit">
      {kind === "highlight" ? (
        <span
          aria-hidden
          className="absolute inset-x-0 inset-y-[12%] -z-1 origin-left -skew-x-6 rounded-xs transition-[scale] duration-320 ease-glide"
          style={{ background: c, scale: seen ? "1 1" : "0 1" }}
        />
      ) : (
        <svg
          aria-hidden
          viewBox="0 0 100 100"
          preserveAspectRatio="none"
          className={cn(
            "absolute -inset-x-0.5 h-full w-[calc(100%+4px)] overflow-visible",
            kind === "strike" ? "z-1" : "-z-1",
            kind === "circle" && "-inset-y-0.5 h-[calc(100%+4px)]",
          )}
        >
          <path
            d={d}
            fill="none"
            stroke={c}
            strokeWidth={2.5}
            pathLength={1}
            strokeDasharray="1.2 1.2"
            style={{
              strokeDashoffset: seen ? 0 : 1.2,
              transition: "stroke-dashoffset .45s cubic-bezier(.4,0,.2,1) .05s",
            }}
            strokeLinecap="round"
          />
        </svg>
      )}
      {children}
    </mark>
  );
}

"use client";
import { type ReactNode, useEffect, useRef } from "react";
import { Glide } from "@/lib/kolam/motion";
import { cn } from "@/lib/utils";

/** One tab stop; arrow keys move between the controls inside. */
export function Toolbar({ label, className, children }: { label: string; className?: string; children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const controls = () => [...ref.current!.querySelectorAll<HTMLElement>("button:not(:disabled), a[href], input")];
  useEffect(() => {
    const all = controls();
    if (all.length && !all.some((el) => el.tabIndex === 0 && el.dataset.roving))
      all.forEach((el, i) => {
        el.tabIndex = i ? -1 : 0;
        el.dataset.roving = "1";
      });
  });
  return (
    <div
      ref={ref}
      role="toolbar"
      aria-label={label}
      onFocus={(e) =>
        controls().forEach((el) => {
          el.tabIndex = el === (e.target as unknown) ? 0 : -1;
        })
      }
      onKeyDown={(e) => {
        if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
        const all = controls();
        const i = all.indexOf(document.activeElement as HTMLElement);
        e.preventDefault();
        all[(i + (e.key === "ArrowRight" ? 1 : -1) + all.length) % all.length]?.focus();
      }}
      className={cn(
        "relative isolate inline-flex animate-pop flex-wrap items-center gap-1 rounded-lg bg-card shadow-raised p-1",
        className,
      )}
    >
      <Glide hover to="button:not(:disabled)" className="rounded-md bg-accent" />
      {children}
    </div>
  );
}
export function ToolbarSeparator() {
  return <span aria-hidden className="mx-1 h-5 w-px bg-border" />;
}

"use client";
import { type ComponentProps, type CSSProperties, useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";

/** Native scrolling with thin bars, and a fade on any edge that hides more content. */
export function ScrollArea({ className, children, label, ...props }: ComponentProps<"div"> & { label: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const [edge, setEdge] = useState({ top: false, bottom: false });
  const sync = () => {
    const el = ref.current;
    if (el) setEdge({ top: el.scrollTop > 2, bottom: el.scrollTop + el.clientHeight < el.scrollHeight - 2 });
  };
  useEffect(() => {
    sync();
    const o = new ResizeObserver(sync);
    o.observe(ref.current!);
    return () => o.disconnect();
  }, []);
  const style = {
    "--fade-top": edge.top ? "36px" : "0px",
    "--fade-bottom": edge.bottom ? "36px" : "0px",
    transition: "--fade-top .35s, --fade-bottom .35s",
    maskImage:
      "linear-gradient(to bottom, transparent, black var(--fade-top), black calc(100% - var(--fade-bottom)), transparent)",
  } as CSSProperties;
  return (
    <div
      ref={ref}
      role="region"
      aria-label={label}
      tabIndex={0}
      onScroll={sync}
      className={cn("overflow-auto [scrollbar-color:var(--input)_transparent] [scrollbar-width:thin]", className)}
      style={style}
      {...props}
    >
      {children}
    </div>
  );
}

"use client";
import { type ReactNode, useEffect, useRef, useState } from "react";
import { TbArrowDown } from "react-icons/tb";
import { Button } from "@/components/ui/kolam/button";
import { cn } from "@/lib/utils";

/** Follows new messages, but stays put once the reader scrolls up. */
export function Conversation({
  children,
  label = "Conversation",
  className,
}: {
  children: ReactNode;
  label?: string;
  className?: string;
}) {
  const box = useRef<HTMLDivElement>(null),
    inner = useRef<HTMLDivElement>(null);
  const stuck = useRef(true);
  const [away, setAway] = useState(false);
  const bottom = (smooth?: boolean) =>
    box.current?.scrollTo({ top: box.current.scrollHeight, behavior: smooth ? "smooth" : "auto" });
  useEffect(() => {
    const o = new ResizeObserver(() => {
      if (stuck.current) bottom();
    });
    o.observe(inner.current!);
    bottom();
    return () => o.disconnect();
  }, []);
  return (
    <div className={cn("relative h-96 w-full", className)}>
      <div
        ref={box}
        role="log"
        aria-label={label}
        tabIndex={0}
        className="h-full overflow-y-auto [scrollbar-width:thin]"
        onScroll={(e) => {
          const el = e.currentTarget,
            near = el.scrollHeight - el.scrollTop - el.clientHeight < 40;
          stuck.current = near;
          setAway(!near);
        }}
      >
        <div ref={inner} className="grid gap-5 p-4">
          {children}
        </div>
      </div>
      {away && (
        <Button
          variant="outline"
          size="sm"
          onClick={() => {
            stuck.current = true;
            bottom(true);
          }}
          className="absolute bottom-3 left-1/2 -translate-x-1/2 animate-pop rounded-full shadow-popup"
        >
          <TbArrowDown />
          Latest
        </Button>
      )}
    </div>
  );
}

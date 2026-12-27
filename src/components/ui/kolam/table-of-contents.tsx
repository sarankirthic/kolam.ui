"use client";
import { type RefObject, useEffect, useState } from "react";
import { Glide, motionOff } from "@/lib/kolam/motion";
import { cn } from "@/lib/utils";

export type ContentsItem = {
  /** The id of the heading on the page. */
  id: string;
  label: string;
  /** 1 for a main heading, 2 for one under it. */
  level?: 1 | 2 | 3;
};

/** Links to the headings on a page. The one being read is marked as you scroll. */
export function TableOfContents({
  items,
  title = "On this page",
  offset = 96,
  container,
  className,
}: {
  items: ContentsItem[];
  title?: string;
  /** Space to leave above a heading in px, for a fixed header. */
  offset?: number;
  /** The element that scrolls, if it is not the whole page. */
  container?: RefObject<HTMLElement | null>;
  className?: string;
}) {
  const [active, setActive] = useState<string | undefined>(items[0]?.id);
  useEffect(() => {
    const box = container?.current;
    const scroller: HTMLElement | Window = box ?? window;
    let frame = 0;
    const read = () => {
      frame = 0;
      const el = box ?? document.documentElement;
      const line = (box?.getBoundingClientRect().top ?? 0) + offset + 8;
      // At the very end, the last heading may never reach the top.
      const end = el.scrollTop > 0 && el.scrollTop + el.clientHeight >= el.scrollHeight - 2;
      const passed = items.filter((i) => (document.getElementById(i.id)?.getBoundingClientRect().top ?? Infinity) <= line);
      setActive((end ? items.at(-1) : (passed.at(-1) ?? items[0]))?.id);
    };
    const later = () => (frame ||= requestAnimationFrame(read));
    read();
    scroller.addEventListener("scroll", later, { passive: true });
    window.addEventListener("resize", later);
    return () => {
      cancelAnimationFrame(frame);
      scroller.removeEventListener("scroll", later);
      window.removeEventListener("resize", later);
    };
  }, [items, offset, container]);
  const go = (id: string) => {
    const target = document.getElementById(id);
    if (!target) return;
    const box = container?.current;
    const top =
      target.getBoundingClientRect().top - (box?.getBoundingClientRect().top ?? 0) + (box ?? document.documentElement).scrollTop - offset;
    (box ?? window).scrollTo({ top, behavior: motionOff() ? "auto" : "smooth" });
    // Keyboard and screen reader users carry on from the heading.
    target.tabIndex = -1;
    target.focus({ preventScroll: true });
    if (!box) history.replaceState(history.state, "", `#${id}`);
  };
  return (
    <nav aria-label={title} className={cn("w-full text-sm", className)}>
      <p className="mb-2.5 font-medium">{title}</p>
      <ul className="relative isolate border-s border-border">
        <Glide to="[aria-current]" className="border-s-2 border-primary" />
        {items.map((i) => (
          <li key={i.id}>
            <a
              href={`#${i.id}`}
              aria-current={active === i.id ? "location" : undefined}
              onClick={(e) => {
                if (e.metaKey || e.ctrlKey || e.shiftKey || e.button) return;
                e.preventDefault();
                go(i.id);
              }}
              style={{ paddingInlineStart: `${(i.level ?? 1) * 0.875}rem` }}
              className={cn(
                "block py-1 transition-colors duration-200 hover:text-foreground",
                active === i.id ? "font-medium text-foreground" : "text-muted-foreground",
              )}
            >
              {i.label}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}

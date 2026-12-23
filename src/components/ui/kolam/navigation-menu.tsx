"use client";
import { type ReactNode, useEffect, useId, useLayoutEffect, useRef, useState } from "react";
import { TbChevronDown } from "react-icons/tb";
import { popupClass } from "@/lib/kolam/floating";
import { glide, Glide, play } from "@/lib/kolam/motion";
import { cn } from "@/lib/utils";

export type NavEntry = {
  label: string;
  href?: string;
  links?: { label: string; description?: string; href: string; icon?: ReactNode }[];
  feature?: ReactNode;
};
/** Site navigation. Panels open on click or hover and share one moving surface. */
export function NavigationMenu({
  items,
  label = "Main",
  className,
}: {
  items: NavEntry[];
  label?: string;
  className?: string;
}) {
  const [open, setOpen] = useState<number | null>(null);
  const root = useRef<HTMLElement>(null);
  const box = useRef<HTMLDivElement>(null);
  const size = useRef<[number, number] | null>(null);
  const last = useRef<number | null>(null);
  const way =
    open !== null && last.current !== null ? (open > last.current ? "animate-next" : "animate-prev") : "animate-fade";
  useLayoutEffect(() => {
    const el = box.current;
    if (el) {
      const now: [number, number] = [el.offsetWidth, el.offsetHeight];
      if (!size.current)
        play(el, [
          { opacity: 0, scale: 0.98, translate: "0 -4px" },
          { opacity: 1, scale: 1, translate: "0 0" },
        ]);
      else if (now.join() !== size.current.join())
        play(
          el,
          [
            { width: `${size.current[0]}px`, height: `${size.current[1]}px` },
            { width: `${now[0]}px`, height: `${now[1]}px` },
          ],
          { duration: 200, easing: glide },
        );
      size.current = now;
    } else size.current = null;
    last.current = open;
  }, [open]);
  const timer = useRef<number | undefined>(undefined);
  const id = useId();
  const later = (v: number | null, ms: number) => {
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setOpen(v), ms);
  };
  useEffect(() => {
    const away = (e: Event) => {
      if (!root.current?.contains(e.target as Node)) setOpen(null);
    };
    document.addEventListener("pointerdown", away);
    return () => {
      document.removeEventListener("pointerdown", away);
      window.clearTimeout(timer.current);
    };
  }, []);
  const panel = open === null ? null : items[open];
  return (
    <nav
      ref={root}
      aria-label={label}
      className={cn("relative", className)}
      onPointerLeave={(e) => {
        if (e.pointerType === "mouse") later(null, 180);
      }}
      onBlur={(e) => {
        if (e.relatedTarget && !root.current!.contains(e.relatedTarget as Node)) setOpen(null);
      }}
      onKeyDown={(e) => {
        if (e.key === "Escape" && open !== null) {
          document.getElementById(`${id}-${open}`)?.focus();
          setOpen(null);
        }
      }}
    >
      <ul className="relative isolate flex flex-wrap items-center gap-1">
        <Glide hover to="button, a" className="rounded-md bg-accent" />
        {items.map((it, i) => (
          <li key={it.label}>
            {it.links ? (
              <button
                id={`${id}-${i}`}
                type="button"
                aria-expanded={open === i}
                aria-controls={`${id}-panel`}
                onClick={() => {
                  window.clearTimeout(timer.current);
                  setOpen(open === i ? null : i);
                }}
                onPointerEnter={(e) => {
                  if (e.pointerType === "mouse" && open !== i) later(i, open === null ? 120 : 40);
                }}
                className={cn(
                  "flex h-9 items-center gap-1 rounded-md px-3 text-sm font-medium",
                  open === i && "text-foreground",
                )}
              >
                {it.label}
                <TbChevronDown
                  size={14}
                  aria-hidden
                  className={cn(
                    "text-muted-foreground transition-transform duration-220 ease-spring",
                    open === i && "rotate-180",
                  )}
                />
              </button>
            ) : (
              <a
                href={it.href}
                onPointerEnter={() => later(null, 80)}
                className="flex h-9 items-center rounded-md px-3 text-sm font-medium"
              >
                {it.label}
              </a>
            )}
          </li>
        ))}
      </ul>
      <div
        id={`${id}-panel`}
        className="absolute start-0 top-full z-40 pt-2"
        onPointerEnter={() => window.clearTimeout(timer.current)}
      >
        {panel?.links && (
          <div
            ref={box}
            className={cn(
              popupClass,
              "flex flex-col overflow-hidden p-2 sm:flex-row",
              panel.feature ? "w-[min(38rem,calc(100vw-3rem))]" : "w-[min(26rem,calc(100vw-3rem))]",
            )}
          >
            {panel.feature && (
              <div className="shrink-0 animate-fade overflow-hidden rounded-md sm:w-52">{panel.feature}</div>
            )}
            <ul key={open} className={cn("grid flex-1 gap-0.5 sm:grid-cols-2", way)}>
              {panel.links.map((l) => (
                <li key={l.label}>
                  <a
                    href={l.href}
                    onClick={() => setOpen(null)}
                    className="block rounded-md p-3 transition-colors hover:bg-muted"
                  >
                    <span className="flex items-center gap-2 text-sm font-medium">
                      {l.icon}
                      {l.label}
                    </span>
                    {l.description && (
                      <span className="mt-0.5 block text-[13px] text-muted-foreground">{l.description}</span>
                    )}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </nav>
  );
}

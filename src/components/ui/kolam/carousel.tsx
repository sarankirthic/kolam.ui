"use client";
import { type ReactNode, useRef, useState } from "react";
import { TbChevronLeft, TbChevronRight } from "react-icons/tb";
import { Button } from "@/components/ui/kolam/button";
import { cn } from "@/lib/utils";
import { clamp } from "@/lib/kolam/utils";

/** Native scroll snapping, so touch and trackpads feel right. */
export function Carousel({
  slides,
  label,
  perView = 1,
  className,
}: {
  slides: ReactNode[];
  label: string;
  perView?: number;
  className?: string;
}) {
  const track = useRef<HTMLUListElement>(null);
  const [at, setAt] = useState(0);
  const last = Math.max(0, slides.length - Math.floor(perView));
  const go = (i: number) => {
    const el = track.current!,
      slide = el.children[clamp(i, 0, last)] as HTMLElement;
    el.scrollTo({ left: slide.offsetLeft - (el.children[0] as HTMLElement).offsetLeft, behavior: "smooth" });
  };
  return (
    <section aria-roledescription="carousel" aria-label={label} className={cn("w-full", className)}>
      <ul
        ref={track}
        tabIndex={0}
        className="flex snap-x snap-mandatory gap-1 overflow-x-auto rounded-xl [scrollbar-width:none]"
        onKeyDown={(e) => {
          if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
            e.preventDefault();
            go(at + (e.key === "ArrowRight" ? 1 : -1));
          }
        }}
        onScroll={(e) => {
          const el = e.currentTarget,
            w = el.children[1]
              ? (el.children[1] as HTMLElement).offsetLeft - (el.children[0] as HTMLElement).offsetLeft
              : 0;
          if (w) setAt(clamp(Math.round(Math.abs(el.scrollLeft) / w), 0, last));
        }}
      >
        {slides.map((s, i) => (
          <li
            key={i}
            aria-roledescription="slide"
            aria-label={`${i + 1} of ${slides.length}`}
            data-on={(i >= at && i < at + Math.max(1, Math.floor(perView))) || undefined}
            className="shrink-0 scale-97 snap-start opacity-45 transition-[scale,opacity] duration-260 ease-spring data-on:scale-100 data-on:opacity-100"
            style={{ width: `calc((100% - ${(perView - 1) * 4}px) / ${perView})` }}
          >
            {s}
          </li>
        ))}
      </ul>
      <div className="mt-3 flex items-center justify-between">
        <div className="flex">
          {Array.from({ length: last + 1 }, (_, i) => (
            <button
              key={i}
              type="button"
              aria-label={`Go to slide ${i + 1}`}
              aria-current={i === at || undefined}
              onClick={() => go(i)}
              className="grid h-6 place-items-center px-1"
            >
              <span
                className={cn(
                  "h-2 rounded-full transition-[width,background-color] duration-240 ease-spring",
                  i === at ? "w-6 bg-primary" : "w-2 bg-input",
                )}
              />
            </button>
          ))}
        </div>
        <div className="flex gap-1">
          <Button
            variant="outline"
            size="icon-sm"
            aria-label="Previous slide"
            disabled={at === 0}
            onClick={() => go(at - 1)}
          >
            <TbChevronLeft />
          </Button>
          <Button
            variant="outline"
            size="icon-sm"
            aria-label="Next slide"
            disabled={at === last}
            onClick={() => go(at + 1)}
          >
            <TbChevronRight />
          </Button>
        </div>
      </div>
    </section>
  );
}

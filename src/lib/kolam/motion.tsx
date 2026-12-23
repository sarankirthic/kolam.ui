"use client";
import {
  type CSSProperties,
  type ReactNode,
  type RefObject,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import { cn } from "@/lib/utils";
import "./base-properties.css";

/* Every component moves with these two curves. `spring` is for things that appear; `glide` is for things that travel. Both start at once and settle gently.
   Animate only translate, scale and opacity where you can: the browser runs those without redrawing the page. */
export const spring = "cubic-bezier(.16, 1, .3, 1)";
export const glide = "cubic-bezier(.22, 1, .36, 1)";

export const motionOff = () =>
  typeof window === "undefined" || window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/** Plays keyframes on an element, unless the person asked for less motion. */
export function play(el: Element | null | undefined, frames: Keyframe[], options: KeyframeAnimationOptions = {}) {
  if (!el || motionOff()) return null;
  return el.animate(frames, { duration: 240, easing: spring, ...options });
}

/** Shrinks an element away, then runs `done`, where you remove it from state. */
export function leave(el: HTMLElement | null | undefined, done: () => void, collapse = false) {
  if (!el || motionOff()) {
    done();
    return;
  }
  if (el.dataset.leaving) return;
  el.dataset.leaving = "1";
  const h = el.offsetHeight;
  const a = el.animate(
    collapse
      ? [
          { height: `${h}px`, opacity: 1, overflow: "clip" },
          { height: "0px", paddingBlock: 0, marginBlock: 0, opacity: 0, overflow: "clip" },
        ]
      : [
          { opacity: 1, scale: 1 },
          { opacity: 0, scale: 0.985 },
        ],
    { duration: collapse ? 220 : 140, easing: "ease-in", fill: "forwards" },
  );
  a.onfinish = () => {
    delete el.dataset.leaving;
    done();
    a.cancel();
  };
}

/** Children marked `data-flip="id"` slide to their new places after any render. New ones pop in. */
export function useFlip<T extends HTMLElement>(): RefObject<T | null> {
  const ref = useRef<T>(null);
  const seen = useRef<Map<string, [number, number]> | null>(null);
  useLayoutEffect(() => {
    const now = new Map<string, [number, number]>();
    ref.current?.querySelectorAll<HTMLElement>("[data-flip]").forEach((el) => {
      const id = el.dataset.flip!,
        at: [number, number] = [el.offsetLeft, el.offsetTop],
        was = seen.current?.get(id);
      now.set(id, at);
      if (!seen.current) return;
      if (!was)
        play(el, [
          { opacity: 0, scale: 0.985 },
          { opacity: 1, scale: 1 },
        ]);
      else if (was[0] !== at[0] || was[1] !== at[1])
        play(el, [{ translate: `${was[0] - at[0]}px ${was[1] - at[1]}px` }, { translate: "0 0" }], {
          duration: 280,
          easing: glide,
        });
    });
    seen.current = now;
  });
  return ref;
}

/**
 * A highlight that slides between siblings. Put it first inside a `relative isolate` parent.
 * It follows whatever matches `to`, or the hovered match when `hover` is set.
 */
export function Glide({ to, hover, className }: { to: string; hover?: boolean; className?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const placed = useRef(false);
  const last = useRef("");
  const place = (target?: HTMLElement | null) => {
    const el = ref.current,
      parent = el?.parentElement;
    if (!el || !parent) return;
    if (!target || !parent.contains(target)) {
      el.style.opacity = "0";
      placed.current = false;
      return;
    }
    let x = target.offsetLeft,
      y = target.offsetTop,
      p = target.offsetParent as HTMLElement | null;
    while (p && p !== parent && parent.contains(p)) {
      x += p.offsetLeft;
      y += p.offsetTop;
      p = p.offsetParent as HTMLElement | null;
    }
    const w = target.offsetWidth,
      h = target.offsetHeight,
      next = `${x},${y},${w},${h}`;
    if (placed.current && last.current === next) return;
    // Start from where it is right now, so quick changes never jump.
    const box = parent.getBoundingClientRect(),
      now = el.getBoundingClientRect(),
      zoom = box.width / parent.offsetWidth || 1;
    const fromX = (now.left - box.left) / zoom + parent.scrollLeft - parent.clientLeft,
      fromY = (now.top - box.top) / zoom + parent.scrollTop - parent.clientTop;
    const fromW = now.width / zoom,
      fromH = now.height / zoom;
    el.getAnimations().forEach((a) => a.cancel());
    el.style.width = `${w}px`;
    el.style.height = `${h}px`;
    el.style.translate = `${x}px ${y}px`;
    el.style.opacity = "1";
    if (placed.current && fromW && fromH)
      play(
        el,
        [
          { translate: `${fromX}px ${fromY}px`, scale: `${fromW / w} ${fromH / h}` },
          { translate: `${x}px ${y}px`, scale: "1 1" },
        ],
        { duration: 260, easing: glide },
      );
    placed.current = true;
    last.current = next;
  };
  useLayoutEffect(() => {
    if (!hover) place(ref.current?.parentElement?.querySelector<HTMLElement>(to));
  });
  useEffect(() => {
    const parent = ref.current!.parentElement!;
    const sync = () => {
      if (!hover) place(parent.querySelector<HTMLElement>(to));
    };
    const over = (e: Event) => {
      const t = (e.target as HTMLElement).closest<HTMLElement>(to);
      if (t) place(t);
    };
    const out = () => place(null);
    const size = new ResizeObserver(sync);
    size.observe(parent);
    if (hover) {
      parent.addEventListener("pointerover", over);
      parent.addEventListener("pointerleave", out);
    }
    return () => {
      size.disconnect();
      parent.removeEventListener("pointerover", over);
      parent.removeEventListener("pointerleave", out);
    };
  }, [to, hover]);
  return (
    <span
      ref={ref}
      aria-hidden
      data-glide
      className={cn("pointer-events-none absolute top-0 left-0 -z-1 origin-top-left opacity-0", className)}
    />
  );
}

/** Digits roll to their new value. Pass the text already formatted, such as "₹1,200". */
export function Roll({ children, className }: { children: string | number; className?: string }) {
  const text = String(children);
  return (
    <span className={className}>
      <span className="sr-only">{text}</span>
      <span aria-hidden className="roll">
        {[...text].map((c, i) =>
          /\d/.test(c) ? (
            <span key={text.length - i} className="roll-digit" data-c={c} style={{ "--d": c } as CSSProperties} />
          ) : (
            <span key={`${text.length - i}${c}`} className="roll-char" data-c={c} />
          ),
        )}
      </span>
    </span>
  );
}

/** Fades the new icon or word in whenever `id` changes. */
export function Swap({
  id,
  children,
  className,
}: {
  id: string | number | boolean;
  children: ReactNode;
  className?: string;
}) {
  const first = useRef(id);
  const changed = useRef(false);
  if (first.current !== id) changed.current = true;
  return (
    <span
      key={String(id)}
      className={cn("inline-flex items-center gap-[inherit]", changed.current && "animate-swap", className)}
    >
      {children}
    </span>
  );
}

export function useInView<T extends Element>(): [RefObject<T | null>, boolean] {
  const ref = useRef<T>(null);
  const [seen, setSeen] = useState(false);
  useEffect(() => {
    const o = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          setSeen(true);
          o.disconnect();
        }
      },
      { threshold: 0.4 },
    );
    o.observe(ref.current!);
    return () => o.disconnect();
  }, []);
  return [ref, seen];
}

/** Feeds the pointer position to CSS as --mx and --my, for a soft light that follows it. */
export const trackLight = (e: { currentTarget: Element; clientX: number; clientY: number }) => {
  const el = e.currentTarget as HTMLElement,
    r = el.getBoundingClientRect();
  el.style.setProperty("--mx", `${e.clientX - r.left}px`);
  el.style.setProperty("--my", `${e.clientY - r.top}px`);
};

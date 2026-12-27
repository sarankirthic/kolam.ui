"use client";
import { type ReactNode, useEffect, useId, useLayoutEffect, useRef, useState } from "react";
import { FloatingFocusManager, FloatingPortal, type Placement, useDismiss, useInteractions, useRole } from "@floating-ui/react";
import { TbX } from "react-icons/tb";
import { Button } from "@/components/ui/kolam/button";
import { popupClass, PopupTree, usePopup } from "@/lib/kolam/floating";
import { motionOff } from "@/lib/kolam/motion";
import { cn } from "@/lib/utils";

export type TourStep = {
  /** CSS selector of the element to point at. Steps with no match on the page are skipped. */
  target: string;
  title: string;
  content?: ReactNode;
  placement?: Placement;
};
type TourProps = {
  steps: TourStep[];
  open: boolean;
  /** `finished` is false when it was closed early. */
  onClose: (finished: boolean) => void;
  /** Space around the highlighted element in px. */
  padding?: number;
};

/** Points at parts of the page one at a time, and dims the rest. */
export function ProductTour(props: TourProps) {
  // Mounted only while open, so it always starts from the first step.
  return props.open ? (
    <PopupTree>
      <Tour {...props} />
    </PopupTree>
  ) : null;
}
function Tour({ steps, onClose, padding = 6 }: TourProps) {
  const id = useId();
  const [found] = useState(() => steps.filter((s) => document.querySelector(s.target)));
  const [at, setAt] = useState(0);
  const [hole, setHole] = useState<{ x: number; y: number; w: number; h: number; r: string } | null>(null);
  const step = found[at];
  const next = useRef<HTMLButtonElement>(null);
  const { refs, floatingStyles, context } = usePopup({
    open: true,
    onOpenChange: (v) => !v && onClose(false),
    placement: step?.placement ?? "bottom",
    gap: padding + 10,
  });
  const { getFloatingProps } = useInteractions([useDismiss(context, { outsidePress: false }), useRole(context)]);

  useEffect(() => {
    if (!found.length) onClose(false);
  }, []);
  useLayoutEffect(() => {
    const el = step && document.querySelector<HTMLElement>(step.target);
    if (!el) return;
    refs.setPositionReference(el);
    el.scrollIntoView({ block: "center", behavior: motionOff() ? "auto" : "smooth" });
    const measure = () => {
      const r = el.getBoundingClientRect();
      setHole({
        x: r.left - padding,
        y: r.top - padding,
        w: r.width + padding * 2,
        h: r.height + padding * 2,
        r: `calc(${getComputedStyle(el).borderTopLeftRadius} + ${padding}px)`,
      });
    };
    measure();
    const size = new ResizeObserver(measure);
    size.observe(el);
    window.addEventListener("scroll", measure, { capture: true, passive: true });
    window.addEventListener("resize", measure);
    return () => {
      size.disconnect();
      window.removeEventListener("scroll", measure, { capture: true });
      window.removeEventListener("resize", measure);
    };
  }, [step, padding]);

  // Each step is a new card, so take the keyboard along.
  useEffect(() => {
    if (at) next.current?.focus({ preventScroll: true });
  }, [at]);

  if (!step) return null;
  const last = at === found.length - 1;
  return (
    <FloatingPortal>
      {/* Blocks clicks on the page. The hole is the inside of one very large shadow. */}
      <div aria-hidden className="fixed inset-0 z-50 animate-fade overflow-hidden">
        {hole && (
          <div
            className="absolute top-0 left-0 shadow-[0_0_0_200vmax_rgb(0_0_0/.55)] transition-[translate,width,height] duration-300 ease-glide"
            style={{ translate: `${hole.x}px ${hole.y}px`, width: hole.w, height: hole.h, borderRadius: hole.r }}
          />
        )}
      </div>
      <FloatingFocusManager context={context} modal initialFocus={next}>
        <div
          ref={refs.setFloating}
          style={floatingStyles}
          aria-labelledby={`${id}-title`}
          aria-describedby={`${id}-body`}
          className="z-50 outline-none"
          {...getFloatingProps()}
        >
          <div key={at} className={cn(popupClass, "w-80 max-w-[calc(100vw-16px)] animate-rise p-4 text-sm")}>
            <div className="flex items-start justify-between gap-3">
              <h3 id={`${id}-title`} className="pt-1 font-semibold">
                {step.title}
              </h3>
              <Button variant="ghost" size="icon-sm" aria-label="Close the tour" className="-me-1.5 -mt-0.5" onClick={() => onClose(false)}>
                <TbX />
              </Button>
            </div>
            <div id={`${id}-body`} className="text-muted-foreground">
              {step.content}
            </div>
            <div className="mt-4 flex items-center gap-2">
              <span className="me-auto text-[13px] text-muted-foreground tabular-nums">
                {at + 1} of {found.length}
              </span>
              {at > 0 && (
                <Button variant="ghost" size="sm" onClick={() => setAt(at - 1)}>
                  Back
                </Button>
              )}
              <Button ref={next} size="sm" onClick={() => (last ? onClose(true) : setAt(at + 1))}>
                {last ? "Done" : "Next"}
              </Button>
            </div>
          </div>
        </div>
      </FloatingFocusManager>
    </FloatingPortal>
  );
}

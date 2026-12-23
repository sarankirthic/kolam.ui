"use client";
import { useRef, useState } from "react";
import { type DialogProps, ModalFrame } from "@/components/ui/kolam/dialog";
import { cn } from "@/lib/utils";
import { useControlled } from "@/lib/kolam/utils";

/** Slides up from the bottom. Pull the handle down to close. */
export function Drawer({ open, onOpenChange, className, ...props }: DialogProps) {
  const [isOpen, set] = useControlled(open, false, onOpenChange);
  const [drag, setDrag] = useState(0);
  const start = useRef<number | null>(null);
  const change = (v: boolean) => {
    setDrag(0);
    set(v);
  };
  return (
    <ModalFrame
      {...props}
      side="bottom"
      open={isOpen}
      onOpenChange={change}
      className={cn("sm:mx-auto sm:max-w-xl ", className)}
      style={drag ? { translate: `0 ${drag}px`, transitionDuration: "0s" } : undefined}
      handle={
        <div
          aria-hidden
          className="grid shrink-0 cursor-grab touch-none place-items-center pt-3 pb-1 active:cursor-grabbing"
          onPointerDown={(e) => {
            start.current = e.clientY;
            e.currentTarget.setPointerCapture(e.pointerId);
          }}
          onPointerMove={(e) => {
            if (start.current !== null) setDrag(Math.max(0, e.clientY - start.current));
          }}
          onPointerUp={() => {
            start.current = null;
            if (drag > 90) change(false);
            else setDrag(0);
          }}
        >
          <span
            className={cn(
              "h-1.5 w-11 rounded-full bg-input transition-[scale] duration-200 ease-spring",
              drag > 90 ? "scale-x-60 bg-ring" : drag > 0 && "scale-x-130",
            )}
          />
        </div>
      }
    />
  );
}

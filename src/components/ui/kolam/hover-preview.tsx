"use client";
import { cloneElement, type ReactElement, type ReactNode, useState } from "react";
import {
  FloatingPortal,
  type Placement,
  safePolygon,
  useDismiss,
  useFocus,
  useHover,
  useInteractions,
} from "@floating-ui/react";
import { popupClass, usePopup, usePopupMotion } from "@/lib/kolam/floating";
import { cn } from "@/lib/utils";

/** Extra detail on hover or focus. Keep anything essential on the page itself. */
export function HoverPreview({
  trigger,
  children,
  placement = "bottom-start",
  className,
}: {
  trigger: ReactElement;
  children: ReactNode;
  placement?: Placement;
  className?: string;
}) {
  const [open, setOpen] = useState(false);
  const { refs, floatingStyles, context } = usePopup({ open, onOpenChange: setOpen, placement, gap: 8 });
  const { isMounted, panel } = usePopupMotion(context);
  const { getReferenceProps, getFloatingProps } = useInteractions([
    useHover(context, { delay: { open: 300, close: 120 }, handleClose: safePolygon() }),
    useFocus(context),
    useDismiss(context),
  ]);
  return (
    <>
      {cloneElement(trigger, getReferenceProps({ ref: refs.setReference, ...(trigger.props as object) }))}
      {isMounted && (
        <FloatingPortal>
          <div ref={refs.setFloating} style={floatingStyles} className="z-50" {...getFloatingProps()}>
            <div {...panel} className={cn(popupClass, "w-72 p-4 text-sm", className)}>
              {children}
            </div>
          </div>
        </FloatingPortal>
      )}
    </>
  );
}

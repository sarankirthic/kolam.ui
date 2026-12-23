"use client";
import type { ReactNode } from "react";
import {
  FloatingTree,
  autoUpdate,
  flip,
  offset,
  shift,
  size,
  useFloating,
  useFloatingNodeId,
  useFloatingParentNodeId,
  useTransitionStatus,
  type FloatingContext,
  type Placement,
} from "@floating-ui/react";

/** Lets nested popups know about each other, so Escape closes only the top one. */
export function PopupTree({ children }: { children: ReactNode }) {
  return useFloatingParentNodeId() === null ? <FloatingTree>{children}</FloatingTree> : <>{children}</>;
}

export function usePopup(o: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  placement?: Placement;
  gap?: number;
  matchWidth?: boolean;
}) {
  const nodeId = useFloatingNodeId();
  const floating = useFloating({
    nodeId,
    open: o.open,
    onOpenChange: o.onOpenChange,
    placement: o.placement ?? "bottom-start",
    whileElementsMounted: autoUpdate,
    middleware: [
      offset(o.gap ?? 6),
      flip({ padding: 8 }),
      shift({ padding: 8 }),
      size({
        padding: 8,
        apply({ rects, elements, availableHeight }) {
          elements.floating.style.setProperty("--popup-max-h", `${Math.max(120, availableHeight)}px`);
          if (o.matchWidth) elements.floating.style.minWidth = `${rects.reference.width}px`;
        },
      }),
    ],
  });
  return { ...floating, nodeId };
}

/** Grows a popup out of the edge nearest its trigger, and shrinks it back on close. */
export function usePopupMotion(context: FloatingContext) {
  const { isMounted, status } = useTransitionStatus(context, { duration: { open: 240, close: 110 } });
  const [side, align] = context.placement.split("-");
  const near = { top: "bottom", bottom: "top", left: "right", right: "left" }[side]!;
  const cross =
    side === "top" || side === "bottom"
      ? align
        ? align === "start"
          ? "left"
          : "right"
        : "center"
      : align
        ? align === "start"
          ? "top"
          : "bottom"
        : "center";
  return {
    isMounted,
    panel: { "data-status": status, "data-side": side, style: { transformOrigin: `${near} ${cross}` } },
  };
}

export const popupClass = "popup rounded-lg bg-popover text-popover-foreground shadow-popup outline-none";

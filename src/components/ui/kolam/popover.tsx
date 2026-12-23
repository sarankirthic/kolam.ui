"use client";
import { cloneElement, type ComponentProps, type ReactElement, type ReactNode } from "react";
import {
  FloatingFocusManager,
  FloatingNode,
  FloatingPortal,
  type Placement,
  useClick,
  useDismiss,
  useInteractions,
  useRole,
} from "@floating-ui/react";
import { popupClass, PopupTree, usePopup, usePopupMotion } from "@/lib/kolam/floating";
import { cn } from "@/lib/utils";
import { useControlled } from "@/lib/kolam/utils";

export function Popover({
  trigger,
  children,
  open,
  onOpenChange,
  placement = "bottom",
  label,
  className,
}: {
  trigger: ReactElement;
  children: ReactNode | ((close: () => void) => ReactNode);
  open?: boolean;
  onOpenChange?: (v: boolean) => void;
  placement?: Placement;
  label?: string;
  className?: string;
}) {
  return (
    <PopupTree>
      <PopoverInner {...{ trigger, open, onOpenChange, placement, label, className }}>{children}</PopoverInner>
    </PopupTree>
  );
}
function PopoverInner({
  trigger,
  children,
  open,
  onOpenChange,
  placement,
  label,
  className,
}: ComponentProps<typeof Popover>) {
  const [isOpen, set] = useControlled(open, false, onOpenChange);
  const { refs, floatingStyles, context, nodeId } = usePopup({ open: isOpen, onOpenChange: set, placement, gap: 8 });
  const { isMounted, panel } = usePopupMotion(context);
  const { getReferenceProps, getFloatingProps } = useInteractions([
    useClick(context),
    useDismiss(context),
    useRole(context),
  ]);
  return (
    <FloatingNode id={nodeId}>
      {cloneElement(trigger, getReferenceProps({ ref: refs.setReference, ...(trigger.props as object) }))}
      {isMounted && (
        <FloatingPortal>
          <FloatingFocusManager context={context} modal={false}>
            <div
              ref={refs.setFloating}
              style={floatingStyles}
              aria-label={label}
              className="z-50 outline-none"
              {...getFloatingProps()}
            >
              <div {...panel} className={cn(popupClass, "max-w-[calc(100vw-16px)] p-4 text-sm", className)}>
                {typeof children === "function" ? children(() => set(false)) : children}
              </div>
            </div>
          </FloatingFocusManager>
        </FloatingPortal>
      )}
    </FloatingNode>
  );
}

"use client";
import { cloneElement, type ReactElement, type ReactNode, useState } from "react";
import {
  FloatingPortal,
  type Placement,
  useDismiss,
  useFocus,
  useHover,
  useInteractions,
  useRole,
} from "@floating-ui/react";
import { Kbd } from "@/components/ui/kolam/kbd";
import { usePopup, usePopupMotion } from "@/lib/kolam/floating";

export function Tooltip({
  content,
  shortcut,
  children,
  placement = "top",
  delay = 350,
}: {
  content: ReactNode;
  shortcut?: string[];
  children: ReactElement;
  placement?: Placement;
  delay?: number;
}) {
  const [open, setOpen] = useState(false);
  const { refs, floatingStyles, context } = usePopup({ open, onOpenChange: setOpen, placement });
  const { isMounted, panel } = usePopupMotion(context);
  const { getReferenceProps, getFloatingProps } = useInteractions([
    useHover(context, { delay: { open: delay }, move: false }),
    useFocus(context),
    useDismiss(context),
    useRole(context, { role: "tooltip" }),
  ]);
  return (
    <>
      {cloneElement(children, getReferenceProps({ ref: refs.setReference, ...(children.props as object) }))}
      {isMounted && (
        <FloatingPortal>
          <div ref={refs.setFloating} style={floatingStyles} className="z-60" {...getFloatingProps()}>
            <div
              {...panel}
              className="popup flex max-w-64 items-center gap-2 rounded-md bg-foreground px-3 py-1.5 text-[13px] font-medium text-background"
            >
              {content}
              {shortcut && (
                <Kbd
                  keys={shortcut}
                  className="opacity-80 [&_kbd]:border-background/30 [&_kbd]:bg-transparent [&_kbd]:text-background"
                />
              )}
            </div>
          </div>
        </FloatingPortal>
      )}
    </>
  );
}

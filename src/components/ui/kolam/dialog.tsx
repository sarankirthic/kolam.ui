"use client";
import { cloneElement, type CSSProperties, type ReactElement, type ReactNode, useId } from "react";
import {
  FloatingFocusManager,
  FloatingNode,
  FloatingOverlay,
  FloatingPortal,
  useDismiss,
  useFloating,
  useFloatingNodeId,
  useInteractions,
  useRole,
  useTransitionStatus,
} from "@floating-ui/react";
import { TbX } from "react-icons/tb";
import { PopupTree } from "@/lib/kolam/floating";
import { cn } from "@/lib/utils";
import { useControlled } from "@/lib/kolam/utils";

const modalSides = {
  center:
    "m-auto max-h-[calc(100dvh-2rem)] w-[calc(100%-2rem)] max-w-md rounded-xl data-[status=initial]:translate-y-1 data-[status=initial]:scale-97 data-[status=initial]:opacity-0 data-[status=close]:scale-98 data-[status=close]:opacity-0",
  right:
    "ms-auto h-dvh w-[min(26rem,calc(100%-3rem))] data-[status=initial]:translate-x-full data-[status=close]:translate-x-full",
  left: "me-auto h-dvh w-[min(20rem,calc(100%-3rem))] data-[status=initial]:-translate-x-full data-[status=close]:-translate-x-full",
  bottom:
    "mt-auto max-h-[88dvh] w-full rounded-t-2xl data-[status=initial]:translate-y-full data-[status=close]:translate-y-full",
};
type ModalProps = {
  open: boolean;
  onOpenChange: (v: boolean) => void;
  side?: keyof typeof modalSides;
  labelledBy?: string;
  describedBy?: string;
  label?: string;
  role?: "dialog" | "alertdialog";
  dismissible?: boolean;
  className?: string;
  style?: CSSProperties;
  children: ReactNode;
};
/** Shared by Dialog, Sheet, Drawer, Lightbox and Command menu. Traps focus and locks page scroll. */
export function Modal(props: ModalProps) {
  return (
    <PopupTree>
      <ModalInner {...props} />
    </PopupTree>
  );
}
function ModalInner({
  open,
  onOpenChange,
  side = "center",
  labelledBy,
  describedBy,
  label,
  role = "dialog",
  dismissible = true,
  className,
  style,
  children,
}: ModalProps) {
  const nodeId = useFloatingNodeId();
  const { refs, context } = useFloating({ nodeId, open, onOpenChange });
  const { isMounted, status } = useTransitionStatus(context, { duration: { open: 220, close: 120 } });
  const { getFloatingProps } = useInteractions([
    useRole(context, { role }),
    useDismiss(context, { outsidePress: dismissible, outsidePressEvent: "mousedown" }),
  ]);
  return (
    <FloatingNode id={nodeId}>
      {isMounted && (
        <FloatingPortal>
          <FloatingOverlay
            lockScroll
            data-status={status}
            className="z-50 flex bg-[#000000]/60 transition-opacity duration-200 data-[status=close]:opacity-0 data-[status=initial]:opacity-0"
          >
            <FloatingFocusManager context={context}>
              <div
                ref={refs.setFloating}
                {...getFloatingProps()}
                data-status={status}
                style={style}
                aria-label={label}
                aria-labelledby={labelledBy}
                aria-describedby={describedBy}
                className={cn(
                  "flex flex-col overflow-hidden bg-popover text-popover-foreground shadow-popup outline-none transition-[translate,scale,opacity] duration-240 will-change-[translate,scale] data-[status=close]:duration-100 data-[status=close]:ease-in",
                  side === "center" ? "ease-spring" : "ease-glide",
                  modalSides[side],
                  className,
                )}
              >
                {children}
              </div>
            </FloatingFocusManager>
          </FloatingOverlay>
        </FloatingPortal>
      )}
    </FloatingNode>
  );
}

export type DialogProps = {
  trigger?: ReactElement<{ onClick?: () => void }>;
  open?: boolean;
  onOpenChange?: (v: boolean) => void;
  title: ReactNode;
  description?: ReactNode;
  footer?: (close: () => void) => ReactNode;
  children?: ReactNode | ((close: () => void) => ReactNode);
  className?: string;
};
/** Title, body and footer used by every modal surface. */
export function ModalFrame({
  side,
  trigger,
  open,
  onOpenChange,
  title,
  description,
  footer,
  children,
  className,
  role,
  dismissible,
  handle,
  style,
}: DialogProps & Pick<ModalProps, "side" | "role" | "dismissible" | "style"> & { handle?: ReactNode }) {
  const id = useId();
  const [isOpen, set] = useControlled(open, false, onOpenChange);
  const close = () => set(false);
  return (
    <>
      {trigger && cloneElement(trigger, { onClick: () => set(true) })}
      <Modal
        open={isOpen}
        onOpenChange={set}
        side={side}
        role={role}
        dismissible={dismissible}
        style={style}
        labelledBy={`${id}-t`}
        describedBy={description ? `${id}-d` : undefined}
        className={className}
      >
        {handle}
        <header className="flex items-start justify-between gap-4 px-5 pt-5">
          <div>
            <h2 id={`${id}-t`} className="text-lg leading-6 font-semibold">
              {title}
            </h2>
            {description && (
              <p id={`${id}-d`} className="mt-1 text-sm text-muted-foreground">
                {description}
              </p>
            )}
          </div>
          {role !== "alertdialog" && (
            <button
              type="button"
              aria-label="Close"
              onClick={close}
              className="-me-1.5 rounded-md p-1.5 text-muted-foreground transition-[rotate,background-color] duration-220 ease-spring hover:bg-muted"
            >
              <TbX />
            </button>
          )}
        </header>
        <div className="min-h-0 flex-1 overflow-y-auto px-5 py-4 text-sm">
          {typeof children === "function" ? children(close) : children}
        </div>
        {footer && <footer className="flex justify-end gap-2 border-t border-border px-5 py-3">{footer(close)}</footer>}
      </Modal>
    </>
  );
}
/** Set `alert` for decisions that need an explicit answer; clicking outside then does nothing. */
export function Dialog({ alert, ...props }: DialogProps & { alert?: boolean }) {
  return <ModalFrame {...props} side="center" role={alert ? "alertdialog" : "dialog"} dismissible={!alert} />;
}

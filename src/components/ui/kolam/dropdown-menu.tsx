"use client";
import { cloneElement, Fragment, type ReactElement, type ReactNode, useLayoutEffect, useRef, useState } from "react";
import {
  FloatingFocusManager,
  FloatingNode,
  FloatingPortal,
  type Placement,
  safePolygon,
  useClick,
  useDismiss,
  useHover,
  useInteractions,
  useListNavigation,
  useRole,
  useTypeahead,
} from "@floating-ui/react";
import { TbCheck, TbChevronRight } from "react-icons/tb";
import { useDirection } from "@/components/ui/kolam/direction";
import { popupClass, PopupTree, usePopup, usePopupMotion } from "@/lib/kolam/floating";
import { Glide } from "@/lib/kolam/motion";
import { cn } from "@/lib/utils";
import { useControlled } from "@/lib/kolam/utils";

export type MenuItem =
  | { type: "separator" }
  | { type: "label"; label: string }
  | {
      type?: "item";
      label: string;
      icon?: ReactNode;
      shortcut?: string;
      onSelect?: () => void;
      destructive?: boolean;
      disabled?: boolean;
      checked?: boolean;
      items?: MenuItem[];
    };

type MenuProps = {
  items: MenuItem[];
  placement?: Placement;
  open?: boolean;
  onOpenChange?: (v: boolean) => void;
  className?: string;
  /** Renders the element that opens the menu. */
  reference?: (props: Record<string, unknown>, open: boolean) => ReactNode;
  /** Opens at a point on screen instead of beside an element. */
  point?: { x: number; y: number } | null;
  nested?: boolean;
  closeAll?: () => void;
};

export function MenuRoot(props: MenuProps) {
  return (
    <PopupTree>
      <MenuInner {...props} />
    </PopupTree>
  );
}
function MenuInner({
  items,
  placement,
  open,
  onOpenChange,
  className,
  reference,
  point,
  nested = false,
  closeAll,
}: MenuProps) {
  const [isOpen, set] = useControlled(open, false, onOpenChange);
  const [active, setActive] = useState<number | null>(null);
  const els = useRef<(HTMLElement | null)[]>([]);
  const labels = useRef<(string | null)[]>([]);
  const rtl = useDirection() === "rtl";
  const { refs, floatingStyles, context, nodeId } = usePopup({
    open: isOpen,
    onOpenChange: set,
    gap: nested ? 3 : 6,
    placement: placement ?? (nested ? (rtl ? "left-start" : "right-start") : "bottom-start"),
  });
  const { isMounted, panel } = usePopupMotion(context);
  useLayoutEffect(() => {
    if (point) refs.setPositionReference({ getBoundingClientRect: () => new DOMRect(point.x, point.y, 0, 0) });
  }, [point, refs]);

  const { getReferenceProps, getFloatingProps, getItemProps } = useInteractions([
    useHover(context, { enabled: nested, delay: { open: 60 }, handleClose: safePolygon({ blockPointerEvents: true }) }),
    useClick(context, { enabled: !point, event: "mousedown", toggle: !nested, ignoreMouse: nested }),
    useRole(context, { role: "menu" }),
    useDismiss(context, { bubbles: { escapeKey: false, outsidePress: true } }),
    useListNavigation(context, { listRef: els, activeIndex: active, onNavigate: setActive, nested, loop: true, rtl }),
    useTypeahead(context, { listRef: labels, activeIndex: active, onMatch: isOpen ? setActive : undefined }),
  ]);
  const close = () => {
    set(false);
    closeAll?.();
  };
  const hasIcons = items.some((i) => "icon" in i && i.icon),
    hasChecks = items.some((i) => "checked" in i);
  let n = 0;

  return (
    <FloatingNode id={nodeId}>
      {reference?.(getReferenceProps({ ref: refs.setReference }), isOpen)}
      {isMounted && (
        <FloatingPortal>
          <FloatingFocusManager context={context} modal={false} initialFocus={nested ? -1 : 0} returnFocus={!nested}>
            <div
              ref={refs.setFloating}
              style={floatingStyles}
              dir={rtl ? "rtl" : undefined}
              className="z-50 outline-none"
              {...getFloatingProps()}
            >
              <div
                {...panel}
                className={cn(
                  popupClass,
                  "relative isolate max-h-(--popup-max-h) min-w-52 overflow-y-auto p-1.5 text-sm",
                  className,
                )}
              >
                <Glide to="[data-active]" className="rounded-sm bg-accent" />
                {items.map((item, i) => {
                  if (item.type === "separator")
                    return <div key={i} role="separator" className="-mx-1 my-1 h-px bg-border" />;
                  if (item.type === "label")
                    return (
                      <div key={i} className="px-2 pt-1.5 pb-1 text-xs font-medium text-muted-foreground">
                        {item.label}
                      </div>
                    );
                  const index = n++;
                  labels.current[index] = item.disabled ? null : item.label;
                  const row = (extra: Record<string, unknown>, childOpen = false) => {
                    const { ref, ...rest } = getItemProps({
                      ...extra,
                      ...(item.items
                        ? {}
                        : {
                            onClick: () => {
                              close();
                              item.onSelect?.();
                            },
                          }),
                    }) as Record<string, unknown> & { ref?: unknown };
                    return (
                      <button
                        type="button"
                        data-active={active === index || childOpen || undefined}
                        disabled={item.disabled}
                        tabIndex={active === index ? 0 : -1}
                        role={"checked" in item ? "menuitemcheckbox" : "menuitem"}
                        aria-checked={"checked" in item ? !!item.checked : undefined}
                        className={cn(
                          "group flex h-8.5 w-full items-center gap-2.5 rounded-sm px-2.5 text-start outline-none disabled:opacity-45",
                          item.destructive && "text-destructive",
                        )}
                        {...rest}
                        ref={(el) => {
                          els.current[index] = el;
                          const outer = extra.ref ?? ref;
                          if (typeof outer === "function") outer(el);
                        }}
                      >
                        {hasChecks && (
                          <span className="w-4">{item.checked && <TbCheck className="animate-pop" />}</span>
                        )}
                        {hasIcons && (
                          <span className="w-4 text-muted-foreground transition-[color,scale] duration-200 ease-spring group-data-active:scale-105 group-data-active:text-current">
                            {item.icon}
                          </span>
                        )}
                        <span className="flex-1 whitespace-nowrap">{item.label}</span>
                        {item.shortcut && <span className="ps-6 text-xs text-muted-foreground">{item.shortcut}</span>}
                        {item.items && (
                          <TbChevronRight className="text-muted-foreground transition-[translate] duration-200 ease-spring group-data-active:translate-x-0.5 rtl:rotate-180" />
                        )}
                      </button>
                    );
                  };
                  return item.items ? (
                    <MenuInner key={i} nested items={item.items} closeAll={close} reference={row} />
                  ) : (
                    <Fragment key={i}>{row({})}</Fragment>
                  );
                })}
              </div>
            </div>
          </FloatingFocusManager>
        </FloatingPortal>
      )}
    </FloatingNode>
  );
}

export function DropdownMenu({
  trigger,
  items,
  placement,
  className,
}: {
  trigger: ReactElement;
  items: MenuItem[];
  placement?: Placement;
  className?: string;
}) {
  return (
    <MenuRoot
      items={items}
      placement={placement}
      className={className}
      reference={(p) => cloneElement(trigger, { ...p, ...(trigger.props as object) })}
    />
  );
}

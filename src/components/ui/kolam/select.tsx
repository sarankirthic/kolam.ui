"use client";
import { type ComponentProps, type KeyboardEvent, type ReactNode, useRef, useState } from "react";
import {
  FloatingFocusManager,
  FloatingNode,
  FloatingPortal,
  useClick,
  useDismiss,
  useInteractions,
  useListNavigation,
  useRole,
  useTypeahead,
} from "@floating-ui/react";
import { TbCheck, TbChevronDown } from "react-icons/tb";
import { fieldClass } from "@/components/ui/kolam/input";
import { popupClass, PopupTree, usePopup, usePopupMotion } from "@/lib/kolam/floating";
import { Glide, Swap } from "@/lib/kolam/motion";
import { cn } from "@/lib/utils";
import { useControlled } from "@/lib/kolam/utils";

export type Option = { value: string; label: string; icon?: ReactNode; hint?: string; disabled?: boolean };
export function Select({
  options,
  value,
  defaultValue = "",
  onValueChange,
  placeholder = "Select",
  label,
  name,
  id,
  disabled,
  className,
  ...aria
}: {
  options: Option[];
  value?: string;
  defaultValue?: string;
  onValueChange?: (v: string) => void;
  placeholder?: string;
  label?: string;
  name?: string;
  id?: string;
  disabled?: boolean;
  required?: boolean;
  className?: string;
  "aria-invalid"?: true;
  "aria-describedby"?: string;
}) {
  return (
    <PopupTree>
      <SelectInner
        {...{ options, value, defaultValue, onValueChange, placeholder, label, name, id, disabled, className, ...aria }}
      />
    </PopupTree>
  );
}
function SelectInner({
  options,
  value,
  defaultValue = "",
  onValueChange,
  placeholder,
  label,
  name,
  id,
  disabled,
  className,
  required: _,
  ...aria
}: ComponentProps<typeof Select>) {
  const [current, set] = useControlled(value, defaultValue, onValueChange);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState<number | null>(null);
  const els = useRef<(HTMLElement | null)[]>([]);
  const labels = useRef<(string | null)[]>([]);
  labels.current = options.map((o) => (o.disabled ? null : o.label));
  const selected = options.findIndex((o) => o.value === current);
  const pick = (i: number) => {
    set(options[i].value);
    setOpen(false);
  };
  const { refs, floatingStyles, context, nodeId } = usePopup({ open, onOpenChange: setOpen, matchWidth: true });
  const { isMounted, panel } = usePopupMotion(context);
  const { getReferenceProps, getFloatingProps, getItemProps } = useInteractions([
    useClick(context, { event: "mousedown" }),
    useDismiss(context),
    useRole(context, { role: "listbox" }),
    useListNavigation(context, {
      listRef: els,
      activeIndex: active,
      selectedIndex: selected < 0 ? null : selected,
      onNavigate: setActive,
      loop: true,
    }),
    useTypeahead(context, {
      listRef: labels,
      activeIndex: active,
      selectedIndex: selected,
      onMatch: open ? setActive : (i) => set(options[i].value),
    }),
  ]);
  const chosen = options[selected];
  return (
    <FloatingNode id={nodeId}>
      <button
        type="button"
        id={id}
        name={name}
        disabled={disabled}
        aria-label={label ? `${label}: ${chosen?.label ?? placeholder}` : undefined}
        {...aria}
        className={cn(fieldClass, "flex h-9.5 items-center justify-between gap-2 px-3 text-start", className)}
        {...getReferenceProps({ ref: refs.setReference })}
      >
        <span className={cn("flex min-w-0 items-center gap-2", !chosen && "text-muted-foreground")}>
          <Swap id={current} className="min-w-0 gap-2">
            {chosen?.icon}
            <span className="truncate">{chosen?.label ?? placeholder}</span>
          </Swap>
        </span>
        <TbChevronDown
          aria-hidden
          className={cn(
            "shrink-0 text-muted-foreground transition-[rotate] duration-220 ease-spring",
            open && "rotate-180",
          )}
        />
      </button>
      {name && <input type="hidden" name={name} value={current} />}
      {isMounted && (
        <FloatingPortal>
          <FloatingFocusManager context={context} modal={false}>
            <div ref={refs.setFloating} style={floatingStyles} className="z-50 outline-none" {...getFloatingProps()}>
              <div
                {...panel}
                className={cn(
                  popupClass,
                  "relative isolate max-h-[min(20rem,var(--popup-max-h))] overflow-y-auto p-1.5 text-sm",
                )}
              >
                <Glide to="[data-active]" className="rounded-sm bg-accent" />
                {options.map((o, i) => (
                  <div
                    key={o.value}
                    role="option"
                    data-active={active === i || undefined}
                    aria-selected={i === selected}
                    aria-disabled={o.disabled || undefined}
                    tabIndex={active === i ? 0 : -1}
                    className={cn(
                      "flex h-8.5 cursor-pointer items-center gap-2 rounded-sm px-2.5 outline-none",
                      o.disabled && "pointer-events-none opacity-45",
                    )}
                    {...getItemProps({
                      ref: (el: HTMLElement | null) => {
                        els.current[i] = el;
                      },
                      onClick: () => pick(i),
                      onKeyDown: (e: KeyboardEvent) => {
                        if (e.key === "Enter" || (e.key === " " && !context.dataRef.current.typing)) {
                          e.preventDefault();
                          pick(i);
                        }
                      },
                    })}
                  >
                    {o.icon}
                    <span className="flex-1 truncate">{o.label}</span>
                    {o.hint && <span className="text-xs text-muted-foreground">{o.hint}</span>}
                    <span className="w-4">{i === selected && <TbCheck className="animate-pop" />}</span>
                  </div>
                ))}
              </div>
            </div>
          </FloatingFocusManager>
        </FloatingPortal>
      )}
    </FloatingNode>
  );
}

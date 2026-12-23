"use client";
import { type ComponentProps, type KeyboardEvent, type PointerEvent, useEffect, useId, useState } from "react";
import { FloatingNode, FloatingPortal, useDismiss, useInteractions } from "@floating-ui/react";
import { TbCheck, TbSelector, TbPlus } from "react-icons/tb";
import { fieldClass } from "@/components/ui/kolam/input";
import { type Option } from "@/components/ui/kolam/select";
import { popupClass, PopupTree, usePopup, usePopupMotion } from "@/lib/kolam/floating";
import { Glide } from "@/lib/kolam/motion";
import { cn } from "@/lib/utils";
import { useControlled, useOptionNav } from "@/lib/kolam/utils";

/** A select you can type in. `onCreate` offers to add text that isn't in the list. */
export function Combobox({
  options,
  value,
  defaultValue = "",
  onValueChange,
  onCreate,
  placeholder = "Search",
  label,
  name,
  className,
}: {
  options: Option[];
  value?: string;
  defaultValue?: string;
  onValueChange?: (v: string) => void;
  onCreate?: (text: string) => void;
  placeholder?: string;
  label: string;
  name?: string;
  className?: string;
}) {
  return (
    <PopupTree>
      <ComboboxInner
        {...{ options, value, defaultValue, onValueChange, onCreate, placeholder, label, name, className }}
      />
    </PopupTree>
  );
}
function ComboboxInner({
  options,
  value,
  defaultValue = "",
  onValueChange,
  onCreate,
  placeholder,
  label,
  name,
  className,
}: ComponentProps<typeof Combobox>) {
  const id = useId();
  const [current, set] = useControlled(value, defaultValue, onValueChange);
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState<string | null>(null);
  const chosen = options.find((o) => o.value === current);
  const q = (query ?? "").trim().toLowerCase();
  const found = options.filter((o) => !o.disabled && (!q || `${o.label} ${o.hint ?? ""}`.toLowerCase().includes(q)));
  const creatable = !!onCreate && !!q && !options.some((o) => o.label.toLowerCase() === q);
  const done = () => {
    setOpen(false);
    setQuery(null);
  };
  const pick = (i: number) => {
    if (i < found.length) set(found[i].value);
    else onCreate?.(query!.trim());
    done();
  };
  const nav = useOptionNav(found.length + (creatable ? 1 : 0), pick);
  const { refs, floatingStyles, context, nodeId } = usePopup({
    open,
    onOpenChange: (v) => (v ? setOpen(true) : done()),
    matchWidth: true,
  });
  const { isMounted, panel } = usePopupMotion(context);
  const { getReferenceProps, getFloatingProps } = useInteractions([useDismiss(context)]);
  useEffect(() => {
    if (open) document.getElementById(`${id}-${nav.active}`)?.scrollIntoView({ block: "nearest" });
  }, [open, nav.active, id]);
  const row = (i: number) => ({
    id: `${id}-${i}`,
    role: "option",
    "aria-selected": i === nav.active,
    onPointerMove: () => nav.setActive(i),
    onPointerDown: (e: PointerEvent) => e.preventDefault(),
    onClick: () => pick(i),
    className: "flex min-h-8.5 cursor-pointer items-center gap-2 rounded-sm px-2.5 py-1",
  });
  return (
    <FloatingNode id={nodeId}>
      <span ref={refs.setReference} className={cn("relative flex w-full items-center", className)}>
        <input
          role="combobox"
          aria-label={label}
          aria-expanded={open}
          aria-controls={id}
          aria-autocomplete="list"
          aria-activedescendant={open && (found.length || creatable) ? `${id}-${nav.active}` : undefined}
          autoComplete="off"
          value={query ?? chosen?.label ?? ""}
          placeholder={placeholder}
          className={cn(fieldClass, "h-9 ps-3 pe-9")}
          {...getReferenceProps({
            onClick: (e) => {
              setOpen(true);
              (e.currentTarget as HTMLInputElement).select();
            },
            onChange: (e) => {
              setQuery((e.target as HTMLInputElement).value);
              nav.setActive(0);
              setOpen(true);
            },
            onKeyDown: (e) => {
              if (!open && e.key === "ArrowDown") {
                e.preventDefault();
                setOpen(true);
              } else if (open) nav.onKeyDown(e as KeyboardEvent);
            },
            onBlur: done,
          })}
        />
        <TbSelector
          aria-hidden
          className="pointer-events-none absolute end-3 text-sm text-muted-foreground transition-[scale] duration-200 ease-spring"
          style={{ scale: open ? "1 .7" : "1" }}
        />
      </span>
      {name && <input type="hidden" name={name} value={current} />}
      {isMounted && (
        <FloatingPortal>
          <div ref={refs.setFloating} style={floatingStyles} className="z-50" {...getFloatingProps()}>
            <div
              id={id}
              role="listbox"
              aria-label={label}
              {...panel}
              className={cn(
                popupClass,
                "relative isolate max-h-[min(18rem,var(--popup-max-h))] overflow-y-auto p-1.5 text-sm",
              )}
            >
              <Glide to='[aria-selected="true"]' className="rounded-sm bg-accent" />
              {found.map((o, i) => (
                <div key={o.value} {...row(i)}>
                  {o.icon}
                  <span className="flex-1">{o.label}</span>
                  {o.hint && <span className="text-xs text-muted-foreground">{o.hint}</span>}
                  <span className="w-4">{o.value === current && <TbCheck className="animate-pop" />}</span>
                </div>
              ))}
              {creatable && (
                <div {...row(found.length)}>
                  <TbPlus className="animate-pop text-primary" />
                  Add "{query!.trim()}"
                </div>
              )}
              {!found.length && !creatable && (
                <p className="px-2 py-4 text-center text-muted-foreground">No match for "{query}"</p>
              )}
            </div>
          </div>
        </FloatingPortal>
      )}
    </FloatingNode>
  );
}

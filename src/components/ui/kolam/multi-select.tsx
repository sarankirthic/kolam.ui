"use client";
import { type ComponentProps, useId, useRef, useState } from "react";
import { FloatingNode, FloatingPortal, useDismiss, useInteractions } from "@floating-ui/react";
import { TbCheck, TbX } from "react-icons/tb";
import { type Option } from "@/components/ui/kolam/select";
import { popupClass, PopupTree, usePopup, usePopupMotion } from "@/lib/kolam/floating";
import { Glide, Roll, useFlip } from "@/lib/kolam/motion";
import { cn } from "@/lib/utils";
import { useControlled, useOptionNav } from "@/lib/kolam/utils";

export function MultiSelect({
  options,
  value,
  defaultValue = [],
  onValueChange,
  placeholder = "Select",
  label,
  className,
}: {
  options: Option[];
  value?: string[];
  defaultValue?: string[];
  onValueChange?: (v: string[]) => void;
  placeholder?: string;
  label: string;
  className?: string;
}) {
  return (
    <PopupTree>
      <MultiSelectInner {...{ options, value, defaultValue, onValueChange, placeholder, label, className }} />
    </PopupTree>
  );
}
function MultiSelectInner({
  options,
  value,
  defaultValue = [],
  onValueChange,
  placeholder,
  label,
  className,
}: ComponentProps<typeof MultiSelect>) {
  const id = useId();
  const [current, set] = useControlled(value, defaultValue, onValueChange);
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const input = useRef<HTMLInputElement>(null);
  const chips = useFlip<HTMLDivElement>();

  const found = options.filter((o) => o.label.toLowerCase().includes(query.trim().toLowerCase()));
  const toggle = (v: string) => set(current.includes(v) ? current.filter((x) => x !== v) : [...current, v]);
  const nav = useOptionNav(found.length, (i) => {
    toggle(found[i].value);
    setQuery("");
  });
  const { refs, floatingStyles, context, nodeId } = usePopup({ open, onOpenChange: setOpen, matchWidth: true });
  const { isMounted, panel } = usePopupMotion(context);
  const { getFloatingProps } = useInteractions([useDismiss(context)]);
  return (
    <FloatingNode id={nodeId}>
      <div
        ref={(el) => {
          refs.setReference(el);
          chips.current = el;
        }}
        onClick={() => {
          input.current?.focus();
          setOpen(true);
        }}
        className={cn(
          "relative flex min-h-9.5 w-full cursor-text flex-wrap items-center gap-1.5 rounded-md border border-border bg-field p-1.5 transition-[border-color,box-shadow] duration-220 focus-within:border-ring focus-within:shadow-[0_0_0_4px_color-mix(in_srgb,var(--ring)_24%,transparent)]",
          className,
        )}
      >
        {current.map((v) => {
          const o = options.find((x) => x.value === v);
          return (
            o && (
              <span
                key={v}
                data-flip={v}
                className="inline-flex h-6 items-center gap-1 rounded-sm bg-secondary ps-2 pe-1 text-[13px] text-secondary-foreground"
              >
                {o.label}
                <button
                  type="button"
                  aria-label={`Remove ${o.label}`}
                  onClick={(e) => {
                    e.stopPropagation();
                    toggle(v);
                  }}
                  className="rounded-sm p-0.5 hover:bg-accent"
                >
                  <TbX size={12} />
                </button>
              </span>
            )
          );
        })}
        <input
          ref={input}
          role="combobox"
          aria-label={label}
          aria-expanded={open}
          aria-controls={id}
          aria-activedescendant={open && found.length ? `${id}-${nav.active}` : undefined}
          value={query}
          placeholder={current.length ? "" : placeholder}
          onChange={(e) => {
            setQuery(e.target.value);
            setOpen(true);
            nav.setActive(0);
          }}
          onBlur={() => setOpen(false)}
          onKeyDown={(e) => {
            if (e.key === "Backspace" && !query) set(current.slice(0, -1));
            else if (!open && e.key === "ArrowDown") {
              e.preventDefault();
              setOpen(true);
            } else if (open) nav.onKeyDown(e);
          }}
          className="h-6 min-w-16 flex-1 bg-transparent px-1.5 text-sm outline-none placeholder:text-muted-foreground"
        />
      </div>
      {isMounted && (
        <FloatingPortal>
          <div
            ref={refs.setFloating}
            style={floatingStyles}
            className="z-50"
            {...getFloatingProps()}
            onPointerDown={(e) => e.preventDefault()}
            onMouseDown={(e) => e.preventDefault()}
          >
            <div {...panel} className={cn(popupClass, "text-sm")}>
              <div
                id={id}
                role="listbox"
                aria-multiselectable
                aria-label={label}
                className="relative isolate max-h-60 overflow-y-auto p-1.5"
              >
                <Glide to="[data-active]" className="rounded-sm bg-accent" />
                {found.map((o, i) => {
                  const on = current.includes(o.value);
                  return (
                    <div
                      key={o.value}
                      id={`${id}-${i}`}
                      role="option"
                      data-active={i === nav.active || undefined}
                      aria-selected={on}
                      onPointerMove={() => nav.setActive(i)}
                      onClick={() => toggle(o.value)}
                      className="flex h-8.5 cursor-pointer items-center gap-2.5 rounded-sm px-2"
                    >
                      <span
                        className={cn(
                          "grid size-4 place-items-center rounded-[4px] border border-input text-xs transition-colors",
                          on && "border-primary bg-primary text-primary-foreground",
                        )}
                      >
                        {on && <TbCheck className="animate-pop" />}
                      </span>
                      {o.icon}
                      {o.label}
                    </div>
                  );
                })}
                {!found.length && <p className="px-2 py-4 text-center text-muted-foreground">No match for "{query}"</p>}
              </div>
              <div className="flex items-center justify-between border-t border-border px-3 py-1.5 text-[13px] text-muted-foreground">
                <span>
                  <Roll>{current.length}</Roll> of {options.length} selected
                </span>
                <button
                  type="button"
                  className="font-medium text-primary"
                  onClick={() => set(current.length === options.length ? [] : options.map((o) => o.value))}
                >
                  {current.length === options.length ? "Clear all" : "Select all"}
                </button>
              </div>
            </div>
          </div>
        </FloatingPortal>
      )}
    </FloatingNode>
  );
}

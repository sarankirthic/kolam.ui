"use client";
import { type ReactNode, useEffect, useId, useRef, useState } from "react";
import { TbPlus } from "react-icons/tb";
import { cn } from "@/lib/utils";

/** A round button that opens into a few actions. Position it yourself, usually in a bottom corner. */
export function SpeedDial({
  actions,
  label = "Create",
  icon = <TbPlus />,
  className,
}: {
  /** Up to about five, with the most likely one first. */
  actions: { label: string; icon: ReactNode; onSelect: () => void }[];
  label?: string;
  icon?: ReactNode;
  className?: string;
}) {
  const [open, setOpen] = useState(false);
  const id = useId();
  const box = useRef<HTMLDivElement>(null);
  const main = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    if (!open) return;
    const away = (e: PointerEvent) => {
      if (!box.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("pointerdown", away);
    return () => document.removeEventListener("pointerdown", away);
  }, [open]);
  const focus = (i: number) => box.current?.querySelectorAll<HTMLElement>("[data-dial]")[i]?.focus();
  return (
    <div
      ref={box}
      className={cn("relative inline-flex", className)}
      onKeyDown={(e) => {
        const all = [...box.current!.querySelectorAll<HTMLElement>("[data-dial]")];
        const at = all.indexOf(document.activeElement as HTMLElement);
        if (e.key === "Escape" && open) {
          e.stopPropagation();
          setOpen(false);
          main.current?.focus();
        } else if (e.key === "ArrowUp" || e.key === "ArrowDown") {
          e.preventDefault();
          if (!open) setOpen(true);
          // The first action sits closest to the button, so up means next.
          const next = at + (e.key === "ArrowUp" ? 1 : -1);
          if (next < 0) main.current?.focus();
          else focus(Math.min(next, all.length - 1));
        }
      }}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) setOpen(false);
      }}
    >
      <ul id={id} inert={!open} className="absolute end-1 bottom-full mb-3 flex flex-col-reverse items-end gap-2.5">
        {actions.map((a, i) => (
          <li
            key={a.label}
            className={cn("transition-[opacity,translate,scale] duration-240 ease-spring", !open && "translate-y-2 scale-95 opacity-0 duration-100")}
            style={{ transitionDelay: open ? `${i * 25}ms` : "0ms" }}
          >
            <button
              type="button"
              data-dial
              onClick={() => {
                a.onSelect();
                setOpen(false);
                main.current?.focus();
              }}
              className="group/dial flex items-center gap-2.5 rounded-full text-sm font-medium whitespace-nowrap transition-[scale] active:scale-96"
            >
              <span className="rounded-md bg-popover px-2.5 py-1 shadow-popup">{a.label}</span>
              <span className="grid size-11 place-items-center rounded-full bg-popover text-lg shadow-popup transition-colors group-hover/dial:bg-accent">{a.icon}</span>
            </button>
          </li>
        ))}
      </ul>
      <button
        ref={main}
        type="button"
        aria-label={label}
        aria-expanded={open}
        aria-controls={id}
        onClick={() => setOpen(!open)}
        className="grid size-14 place-items-center rounded-full bg-primary text-2xl text-primary-foreground shadow-popup transition-[scale] duration-200 ease-spring active:scale-94"
      >
        <span className={cn("transition-[rotate] duration-240 ease-spring", open && "rotate-45")}>{icon}</span>
      </button>
    </div>
  );
}

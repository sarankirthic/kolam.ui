"use client";
import { type ReactNode, useId } from "react";
import { TbChevronDown } from "react-icons/tb";
import { cn } from "@/lib/utils";
import { useControlled } from "@/lib/kolam/utils";

export function Collapsible({
  trigger,
  open,
  defaultOpen = false,
  onOpenChange,
  triggerClassName,
  className,
  children,
}: {
  trigger: ReactNode;
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (v: boolean) => void;
  triggerClassName?: string;
  className?: string;
  children: ReactNode;
}) {
  const id = useId();
  const [isOpen, set] = useControlled(open, defaultOpen, onOpenChange);
  return (
    <div className={cn("w-full", className)}>
      <button
        type="button"
        aria-expanded={isOpen}
        aria-controls={id}
        onClick={() => set(!isOpen)}
        className={cn(
          "flex w-full items-center justify-between gap-3 text-start text-sm font-medium",
          triggerClassName,
        )}
      >
        {trigger}
        <TbChevronDown
          aria-hidden
          className={cn(
            "shrink-0 text-muted-foreground transition-transform duration-240 ease-spring",
            isOpen && "rotate-180",
          )}
        />
      </button>
      <div
        id={id}
        inert={!isOpen}
        className={cn(
          "grid transition-[grid-template-rows] duration-240 ease-glide",
          isOpen ? "grid-rows-[1fr]" : "grid-rows-[0fr]",
        )}
      >
        <div
          className={cn(
            "min-h-0 overflow-hidden transition-[opacity] duration-200",
            isOpen ? "opacity-100" : "opacity-0",
          )}
        >
          {children}
        </div>
      </div>
    </div>
  );
}

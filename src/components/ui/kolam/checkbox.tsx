"use client";
import { type ComponentProps, type ReactNode, useEffect, useRef } from "react";
import { cn } from "@/lib/utils";

export function Checkbox({
  label,
  description,
  indeterminate = false,
  className,
  ...props
}: Omit<ComponentProps<"input">, "type"> & {
  label?: ReactNode;
  description?: ReactNode;
  indeterminate?: boolean;
}) {
  const ref = useRef<HTMLInputElement>(null);
  useEffect(() => {
    if (ref.current) ref.current.indeterminate = indeterminate;
  }, [indeterminate, props.checked]);
  return (
    <label className={cn("group inline-flex items-start gap-2.5 text-sm has-disabled:opacity-50", className)}>
      <span className="relative mt-0.5 inline-flex size-4 shrink-0">
        <input
          ref={ref}
          type="checkbox"
          className="peer size-4 appearance-none rounded-[4px] border border-input bg-field transition-[background-color,border-color,scale] duration-200 ease-spring active:scale-97 checked:border-primary checked:bg-primary indeterminate:border-primary indeterminate:bg-primary"
          {...props}
        />
        <svg
          viewBox="0 0 16 16"
          className="pointer-events-none absolute inset-0 text-primary-foreground [&_path]:transition-[stroke-dashoffset] [&_path]:duration-200 [&_path]:[stroke-dashoffset:1] peer-checked:[&_path]:[stroke-dashoffset:0] peer-indeterminate:opacity-0"
          aria-hidden
        >
          <path
            pathLength={1}
            strokeDasharray="1 1"
            d="M4 8.3 6.8 11 12 5.3"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
        <span className="pointer-events-none absolute inset-x-1 top-1/2 h-0.5 -translate-y-1/2 rounded scale-x-0 bg-primary-foreground transition-[scale] duration-200 ease-spring peer-indeterminate:scale-x-100" />
      </span>
      {label && (
        <span>
          <span className="font-medium">{label}</span>
          {description && <span className="block text-[13px] text-muted-foreground">{description}</span>}
        </span>
      )}
    </label>
  );
}

"use client";
import { type ComponentProps, useLayoutEffect, useRef } from "react";
import { useMergeRefs } from "@floating-ui/react";
import { fieldClass } from "@/components/ui/kolam/input";
import { glide, play } from "@/lib/kolam/motion";
import { cn } from "@/lib/utils";
import { clamp } from "@/lib/kolam/utils";

/** Grows with its content between minRows and maxRows. */
export function Textarea({
  minRows = 3,
  maxRows = 10,
  className,
  onInput,
  value,
  ref,
  ...props
}: ComponentProps<"textarea"> & { minRows?: number; maxRows?: number }) {
  const own = useRef<HTMLTextAreaElement>(null);
  const merged = useMergeRefs([own, ref ?? null]);
  const fit = () => {
    const el = own.current;
    if (!el) return;
    const from = el.offsetHeight,
      ready = !!el.style.height;
    el.style.height = "auto";
    const pad = 18;
    el.style.height = `${clamp(el.scrollHeight + 2, minRows * 20 + pad, maxRows * 20 + pad)}px`;
    if (ready && from !== el.offsetHeight)
      play(el, [{ height: `${from}px` }, { height: el.style.height }], { duration: 160, easing: glide });
  };
  useLayoutEffect(fit, [value, minRows, maxRows]);
  return (
    <textarea
      ref={merged}
      value={value}
      rows={minRows}
      onInput={(e) => {
        fit();
        onInput?.(e);
      }}
      className={cn(fieldClass, "block resize-none px-3 py-2 leading-5", className)}
      {...props}
    />
  );
}

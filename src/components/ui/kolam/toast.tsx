"use client";
import { useEffect, useRef, useState } from "react";
import { FloatingPortal } from "@floating-ui/react";
import { TbAlertCircle, TbCircleCheck, TbX } from "react-icons/tb";
import { Button } from "@/components/ui/kolam/button";
import { popupClass } from "@/lib/kolam/floating";
import { play, useFlip } from "@/lib/kolam/motion";
import { cn } from "@/lib/utils";

export type ToastOptions = {
  title: string;
  description?: string;
  tone?: "neutral" | "success" | "error";
  action?: { label: string; onClick: () => void };
  duration?: number;
};
type ToastItem = ToastOptions & { id: number };
let toastItems: ToastItem[] = [];
let toastId = 0;
const toastListeners = new Set<(t: ToastItem[]) => void>();
const publish = (next: ToastItem[]) => {
  toastItems = next;
  toastListeners.forEach((l) => l(next));
};
export const dismissToast = (id: number) => publish(toastItems.filter((t) => t.id !== id));
/** Call from anywhere. Needs one <Toaster /> on the page. */
export const toast = (o: ToastOptions | string) => {
  const id = ++toastId;
  // <InterfaceSounds /> plays this if the page has one.
  if (typeof o !== "string" && (o.tone === "success" || o.tone === "error"))
    window.dispatchEvent(new CustomEvent("interface-sound", { detail: o.tone }));
  publish([...toastItems, { ...(typeof o === "string" ? { title: o } : o), id }].slice(-4));
  return id;
};
export function Toaster() {
  const [items, setItems] = useState(toastItems);
  const [paused, setPaused] = useState(false);
  const stack = useFlip<HTMLElement>();
  useEffect(() => {
    toastListeners.add(setItems);
    return () => {
      toastListeners.delete(setItems);
    };
  }, []);
  return (
    <FloatingPortal>
      <section
        ref={stack}
        aria-label="Notifications"
        className="pointer-events-none fixed inset-x-4 bottom-4 z-70 ms-auto grid gap-2 sm:w-88"
        onPointerEnter={() => setPaused(true)}
        onPointerLeave={() => setPaused(false)}
        onFocus={() => setPaused(true)}
        onBlur={() => setPaused(false)}
      >
        <div role="status" aria-live="polite" className="contents">
          {items.map((t) => (
            <ToastRow key={t.id} item={t} paused={paused} />
          ))}
        </div>
      </section>
    </FloatingPortal>
  );
}
function ToastRow({ item, paused }: { item: ToastItem; paused: boolean }) {
  const row = useRef<HTMLDivElement>(null);
  const away = () => {
    const a = play(
      row.current,
      [
        { opacity: 1, translate: "0 0", scale: 1 },
        { opacity: 0, translate: "16px 0", scale: 0.98 },
      ],
      { duration: 120, easing: "ease-in", fill: "forwards" },
    );
    if (a) a.onfinish = () => dismissToast(item.id);
    else dismissToast(item.id);
  };
  useEffect(() => {
    if (paused || item.duration === Infinity) return;
    const t = window.setTimeout(away, item.duration ?? (item.action ? 8000 : 5000));
    return () => window.clearTimeout(t);
  }, [paused, item]);
  return (
    <div
      ref={row}
      data-flip={item.id}
      className={cn(popupClass, "pointer-events-auto relative overflow-hidden flex items-start gap-3 p-3.5 text-sm")}
    >
      {item.tone === "success" && (
        <TbCircleCheck className="mt-0.5 shrink-0 animate-[pop_.27s_var(--ease-spring)_backwards] text-base text-success" />
      )}
      {item.tone === "error" && (
        <TbAlertCircle className="mt-0.5 shrink-0 animate-[shake_.3s_ease-in-out] text-base text-destructive" />
      )}
      <div className="min-w-0 flex-1">
        <p className="font-medium">{item.title}</p>
        {item.description && <p className="text-muted-foreground">{item.description}</p>}
      </div>
      {item.action && (
        <Button
          variant="outline"
          size="sm"
          onClick={() => {
            item.action!.onClick();
            dismissToast(item.id);
          }}
        >
          {item.action.label}
        </Button>
      )}
      <button
        type="button"
        aria-label="Dismiss"
        onClick={away}
        className="rounded p-1 text-muted-foreground hover:bg-muted"
      >
        <TbX size={14} />
      </button>
      {item.duration !== Infinity && (
        <span
          aria-hidden
          className="absolute inset-x-0 bottom-0 h-0.5 origin-left bg-ring/60"
          style={{
            animation: `grow-x ${item.duration ?? (item.action ? 8000 : 5000)}ms linear reverse both`,
            animationPlayState: paused ? "paused" : "running",
          }}
        />
      )}
    </div>
  );
}

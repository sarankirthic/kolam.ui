"use client";
import { type ReactNode, useEffect, useRef, useState } from "react";
import { TbX } from "react-icons/tb";
import { leave } from "@/lib/kolam/motion";
import { cn } from "@/lib/utils";

const tones = {
  primary: "bg-primary text-primary-foreground",
  neutral: "bg-secondary text-secondary-foreground",
  warning: "bg-[#f5c451] text-[#2b2000]",
};

/** One line across the top of a page, for news that everyone should see. */
export function Banner({
  children,
  icon,
  action,
  tone = "primary",
  dismissible = true,
  storageKey,
  onDismiss,
  className,
}: {
  children: ReactNode;
  icon?: ReactNode;
  /** A link or a small button. */
  action?: ReactNode;
  tone?: "primary" | "neutral" | "warning";
  dismissible?: boolean;
  /** Remembers in this browser that it was closed. Use a new key for each announcement. */
  storageKey?: string;
  onDismiss?: () => void;
  className?: string;
}) {
  const box = useRef<HTMLElement>(null);
  // With a key, wait for the browser's answer first, so a closed banner never flashes up.
  const [shown, setShown] = useState(!storageKey);
  useEffect(() => {
    if (!storageKey) return;
    try {
      setShown(localStorage.getItem(storageKey) !== "closed");
    } catch {
      setShown(true);
    }
  }, [storageKey]);
  if (!shown) return null;
  const close = () =>
    leave(
      box.current,
      () => {
        setShown(false);
        try {
          if (storageKey) localStorage.setItem(storageKey, "closed");
        } catch {
          // Storage can be blocked. The banner still closes for now.
        }
        onDismiss?.();
      },
      true,
    );
  return (
    <aside
      ref={box}
      aria-label="Announcement"
      className={cn("relative w-full animate-fade px-11 py-2.5 text-sm", tones[tone], className)}
    >
      <div className="flex flex-wrap items-center justify-center gap-x-3 gap-y-1 text-center">
        {icon && (
          <span aria-hidden className="text-base">
            {icon}
          </span>
        )}
        <span>{children}</span>
        {action && <span className="font-medium underline-offset-4 [&_a]:underline [&_button]:underline">{action}</span>}
      </div>
      {dismissible && (
        <button
          type="button"
          aria-label="Close announcement"
          onClick={close}
          className="absolute end-2 top-1.5 grid size-7 place-items-center rounded-sm opacity-75 outline-current! transition-opacity duration-200 hover:opacity-100"
        >
          <TbX />
        </button>
      )}
    </aside>
  );
}

"use client";
import { type ReactNode } from "react";
import { Glide } from "@/lib/kolam/motion";
import { cn } from "@/lib/utils";
import { useControlled } from "@/lib/kolam/utils";

/** The bar at the bottom of a phone app. Keep it to five places or fewer. */
export function BottomNav({
  items,
  value,
  defaultValue,
  onValueChange,
  label = "Main",
  className,
}: {
  items: { id: string; label: string; icon: ReactNode; href?: string; badge?: number }[];
  value?: string;
  defaultValue?: string;
  onValueChange?: (id: string) => void;
  label?: string;
  className?: string;
}) {
  const [current, set] = useControlled(value, defaultValue ?? items[0]?.id ?? "", onValueChange);
  return (
    <nav aria-label={label} className={cn("w-full bg-card pb-[env(safe-area-inset-bottom)] shadow-[0_-1px_0_var(--edge)]", className)}>
      <ul className="relative isolate flex px-2 py-1.5">
        <Glide to="[data-pill]" className="rounded-full bg-secondary" />
        {items.map((item) => {
          const on = item.id === current;
          const Tag = item.href ? "a" : "button";
          return (
            <li key={item.id} className="flex-1">
              <Tag
                {...(item.href ? { href: item.href } : { type: "button" as const })}
                aria-current={on ? "page" : undefined}
                aria-label={item.badge ? `${item.label}, ${item.badge} new` : undefined}
                onClick={() => set(item.id)}
                className={cn("flex w-full flex-col items-center gap-0.5 rounded-md py-1 text-xs font-medium transition-[color,scale] duration-200 ease-spring active:scale-95", on ? "text-foreground" : "text-muted-foreground hover:text-foreground")}
              >
                <span data-pill={on || undefined} className="relative grid h-8 w-14 place-items-center text-[1.35rem]">
                  {item.icon}
                  {!!item.badge && (
                    <span className="absolute top-0 left-1/2 ms-1 min-w-4.5 rounded-full bg-destructive px-1 text-center text-[11px] leading-4.5 font-semibold text-destructive-foreground tabular-nums">
                      {item.badge > 99 ? "99+" : item.badge}
                    </span>
                  )}
                </span>
                {item.label}
              </Tag>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

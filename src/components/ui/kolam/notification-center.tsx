"use client";
import { type ReactNode, useState } from "react";
import { TbBell, TbChecks } from "react-icons/tb";
import { Button } from "@/components/ui/kolam/button";
import { Popover } from "@/components/ui/kolam/popover";
import { ToggleGroup } from "@/components/ui/kolam/toggle-group";
import { cn } from "@/lib/utils";

export type Notice = {
  id: string;
  title: ReactNode;
  body?: string;
  /** Shown as written, such as "5 min ago". */
  time: string;
  read?: boolean;
  /** An avatar or an icon. */
  icon?: ReactNode;
};

/** A bell with a count that opens an inbox. You keep the list and mark items as read. */
export function NotificationCenter({
  notices,
  onOpenNotice,
  onReadAll,
  label = "Notifications",
  className,
}: {
  /** Newest first. */
  notices: Notice[];
  /** Runs when one is clicked. Mark it as read here, and go to what it is about. */
  onOpenNotice?: (n: Notice) => void;
  onReadAll?: () => void;
  label?: string;
  className?: string;
}) {
  const [view, setView] = useState("all");
  const unread = notices.filter((n) => !n.read);
  const shown = view === "unread" ? unread : notices;
  return (
    <Popover
      label={label}
      placement="bottom-end"
      className="w-92 overflow-hidden p-0"
      trigger={
        <Button
          variant="ghost"
          size="icon"
          aria-label={unread.length ? `${label}, ${unread.length} unread` : label}
          className={cn("relative text-lg", className)}
        >
          <TbBell />
          {unread.length > 0 && (
            <span
              key={unread.length}
              aria-hidden
              className="absolute end-0.5 top-0.5 grid h-4 min-w-4 animate-pop place-items-center rounded-full bg-destructive px-1 text-[10px] leading-none font-semibold text-destructive-foreground tabular-nums"
            >
              {unread.length > 99 ? "99+" : unread.length}
            </span>
          )}
        </Button>
      }
    >
      <header className="flex items-center justify-between gap-2 border-b border-border py-2 ps-3 pe-2">
        <ToggleGroup
          label="Show"
          value={[view]}
          onValueChange={(v) => v[0] && setView(v[0])}
          options={[
            { value: "all", label: "All" },
            { value: "unread", label: "Unread" },
          ]}
        />
        {onReadAll && (
          <Button variant="ghost" size="sm" disabled={!unread.length} onClick={onReadAll}>
            <TbChecks />
            Mark all read
          </Button>
        )}
      </header>
      {shown.length ? (
        <ul className="max-h-96 overflow-y-auto p-1.5">
          {shown.map((n) => (
            <li key={n.id}>
              <button
                type="button"
                onClick={() => onOpenNotice?.(n)}
                className="flex w-full items-start gap-3 rounded-sm p-2.5 text-start -outline-offset-2! transition-colors duration-200 hover:bg-accent"
              >
                {n.icon && <span className="mt-0.5 shrink-0 text-lg text-muted-foreground">{n.icon}</span>}
                <span className="min-w-0 flex-1">
                  <span className={cn("block", !n.read && "font-medium")}>
                    {!n.read && <span className="sr-only">Unread: </span>}
                    {n.title}
                  </span>
                  {n.body && <span className="line-clamp-2 text-[13px] text-muted-foreground">{n.body}</span>}
                  <span className="mt-0.5 block text-xs text-muted-foreground">{n.time}</span>
                </span>
                <span
                  aria-hidden
                  className={cn("mt-1.5 size-2 shrink-0 rounded-full bg-(--chart-1) transition-[scale] duration-200", n.read && "scale-0")}
                />
              </button>
            </li>
          ))}
        </ul>
      ) : (
        <p className="px-6 py-12 text-center text-muted-foreground">
          {view === "unread" ? "You have read everything" : "Nothing here yet"}
        </p>
      )}
    </Popover>
  );
}

"use client";
import { type ReactNode } from "react";
import { cn } from "@/lib/utils";

/** A row for lists and settings: media, text, then controls. */
export function Item({
  media,
  title,
  description,
  end,
  href,
  className,
}: {
  media?: ReactNode;
  title: ReactNode;
  description?: ReactNode;
  end?: ReactNode;
  href?: string;
  className?: string;
}) {
  const body = (
    <>
      {media && (
        <span className="shrink-0 text-lg text-muted-foreground transition-[scale,color] duration-220 ease-spring group-hover:scale-105 group-hover:text-foreground">
          {media}
        </span>
      )}
      <span className="min-w-0 flex-1">
        <span className="block truncate text-sm font-medium">{title}</span>
        {description && <span className="block text-[13px] text-muted-foreground">{description}</span>}
      </span>
      {end && (
        <span
          className={cn(
            "flex shrink-0 items-center gap-2 text-sm text-muted-foreground transition-[translate] duration-220 ease-spring",
            href && "group-hover:translate-x-1",
          )}
        >
          {end}
        </span>
      )}
    </>
  );
  const cls = cn("group flex w-full items-center gap-3 rounded-md px-3 py-3 transition-colors", className);
  return href ? (
    <a href={href} className={cn(cls, "hover:bg-muted")}>
      {body}
    </a>
  ) : (
    <div className={cls}>{body}</div>
  );
}

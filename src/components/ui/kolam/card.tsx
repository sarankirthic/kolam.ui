"use client";
import { type ComponentProps, type ReactNode } from "react";
import { trackLight } from "@/lib/kolam/motion";
import { cn } from "@/lib/utils";

export function Card({
  title,
  description,
  action,
  footer,
  className,
  children,
  ...props
}: Omit<ComponentProps<"section">, "title"> & {
  title?: ReactNode;
  description?: ReactNode;
  action?: ReactNode;
  footer?: ReactNode;
}) {
  return (
    <section
      onPointerMove={trackLight}
      className={cn(
        "lit w-full animate-rise overflow-hidden rounded-xl bg-card shadow-raised text-card-foreground",
        className,
      )}
      {...props}
    >
      {(title || action) && (
        <header className="flex items-start justify-between gap-4 px-5 pt-5">
          <div>
            {title && <h3 className="font-semibold">{title}</h3>}
            {description && <p className="mt-1 text-sm text-muted-foreground">{description}</p>}
          </div>
          {action}
        </header>
      )}
      {children && <div className="p-5">{children}</div>}
      {footer && (
        <footer className="flex items-center justify-end gap-2 border-t border-border bg-muted/40 px-5 py-3">
          {footer}
        </footer>
      )}
    </section>
  );
}

"use client";
import { type ReactNode } from "react";
import { cn } from "@/lib/utils";

export function Empty({
  icon,
  title,
  description,
  action,
  className,
}: {
  icon?: ReactNode;
  title: ReactNode;
  description?: ReactNode;
  action?: ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "grid w-full justify-items-center gap-1 rounded-lg stagger border border-dashed border-input px-6 py-12 text-center",
        className,
      )}
    >
      {icon && (
        <span className="mb-3 text-primary">
          <span className="grid size-14 place-items-center rounded-xl bg-card text-2xl shadow-raised">{icon}</span>
        </span>
      )}
      <p className="font-medium">{title}</p>
      {description && <p className="max-w-sm text-sm text-muted-foreground">{description}</p>}
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}

"use client";
import { type ReactNode } from "react";
import { TbAlertCircle, TbCircleCheck, TbInfoCircle, TbAlertTriangle, TbX } from "react-icons/tb";
import { leave } from "@/lib/kolam/motion";
import { cn } from "@/lib/utils";

const alertTones = {
  info: { icon: <TbInfoCircle />, color: "text-primary" },
  success: { icon: <TbCircleCheck />, color: "text-success" },
  warning: { icon: <TbAlertTriangle />, color: "text-warning" },
  error: { icon: <TbAlertCircle />, color: "text-destructive" },
};
export function Alert({
  tone = "info",
  title,
  action,
  onDismiss,
  className,
  children,
}: {
  tone?: keyof typeof alertTones;
  title: ReactNode;
  action?: ReactNode;
  onDismiss?: () => void;
  className?: string;
  children?: ReactNode;
}) {
  const t = alertTones[tone];
  return (
    <div
      role={tone === "error" || tone === "warning" ? "alert" : "status"}
      className={cn(
        "flex w-full animate-rise items-start gap-3 rounded-lg bg-card shadow-raised p-3.5 text-sm",
        className,
      )}
    >
      <span className={cn("mt-0.5 animate-[pop_.27s_var(--ease-spring)_backwards] text-base", t.color)}>{t.icon}</span>
      <div className="min-w-0 flex-1">
        <p className="font-medium">{title}</p>
        {children && <div className="mt-0.5 text-muted-foreground">{children}</div>}
        {action && <div className="mt-2.5">{action}</div>}
      </div>
      {onDismiss && (
        <button
          type="button"
          aria-label="Dismiss"
          onClick={(e) => leave(e.currentTarget.parentElement, onDismiss, true)}
          className="rounded p-1 text-muted-foreground hover:bg-muted"
        >
          <TbX size={14} />
        </button>
      )}
    </div>
  );
}

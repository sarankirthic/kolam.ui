"use client";
import { useState } from "react";
import { TbAlertCircle, TbCheck, TbChevronDown, TbRefresh, TbX } from "react-icons/tb";
import { ProgressRing } from "@/components/ui/kolam/progress-ring";
import { cn } from "@/lib/utils";
import { formatBytes } from "@/lib/kolam/utils";

export type Upload = {
  id: string;
  name: string;
  /** In bytes. */
  size: number;
  status: "waiting" | "uploading" | "done" | "failed";
  /** 0 to 100. */
  progress?: number;
  error?: string;
};

/** Files on their way up, in a panel that folds out of the way. You do the uploading and pass in the state. */
export function UploadQueue({
  uploads,
  onRetry,
  onCancel,
  onClose,
  className,
}: {
  uploads: Upload[];
  onRetry?: (id: string) => void;
  onCancel?: (id: string) => void;
  /** Adds a close button once nothing is left to upload. */
  onClose?: () => void;
  className?: string;
}) {
  const [open, setOpen] = useState(true);
  const done = uploads.filter((u) => u.status === "done").length,
    failed = uploads.filter((u) => u.status === "failed").length,
    left = uploads.length - done - failed;
  const files = (n: number) => `${n} ${n === 1 ? "file" : "files"}`;
  const title = left ? `Uploading ${files(left)}` : failed ? `${files(failed)} could not be uploaded` : `${files(done)} uploaded`;
  // A failed file is not on its way, so it does not hold the bar back.
  const total = uploads.filter((u) => u.status !== "failed").reduce((n, u) => n + u.size, 0);
  const sent = uploads.reduce((n, u) => n + u.size * (u.status === "done" ? 1 : u.status === "uploading" ? (u.progress ?? 0) / 100 : 0), 0);
  const small = "grid size-7 place-items-center rounded-sm text-muted-foreground transition-colors hover:bg-accent hover:text-foreground";
  return (
    <section aria-label="Uploads" className={cn("w-full max-w-sm overflow-hidden rounded-lg bg-popover text-sm shadow-popup", className)}>
      <div className="flex h-12 items-center gap-1 ps-4 pe-2.5">
        <p role="status" className="min-w-0 flex-1 truncate font-medium">
          {title}
        </p>
        <button type="button" aria-expanded={open} aria-label={open ? "Hide files" : "Show files"} onClick={() => setOpen(!open)} className={small}>
          <TbChevronDown className={cn("transition-[rotate] duration-220 ease-spring", !open && "rotate-180")} />
        </button>
        {onClose && !left && (
          <button type="button" aria-label="Close" onClick={onClose} className={small}>
            <TbX />
          </button>
        )}
      </div>
      <div aria-hidden className="h-0.5 bg-field">
        <div className={cn("h-full bg-primary transition-[width,opacity] duration-280 ease-glide", !left && "opacity-0")} style={{ width: `${total ? (sent / total) * 100 : 0}%` }} />
      </div>
      {open && (
        <ul className="max-h-64 animate-fade overflow-y-auto p-1.5">
          {uploads.map((u) => (
            <li key={u.id} className="flex items-center gap-3 rounded-sm px-2.5 py-2">
              <span className="grid size-6 shrink-0 place-items-center text-lg">
                {u.status === "done" ? (
                  <TbCheck aria-hidden className="animate-pop text-success" />
                ) : u.status === "failed" ? (
                  <TbAlertCircle aria-hidden className="text-destructive" />
                ) : (
                  <ProgressRing size={22} thickness={14} label={u.name} value={u.progress ?? 0}>
                    {""}
                  </ProgressRing>
                )}
              </span>
              <span className="min-w-0 flex-1">
                <span className="block truncate">{u.name}</span>
                <span className={cn("block truncate text-[13px] text-muted-foreground tabular-nums", u.status === "failed" && "text-destructive")}>
                  {u.status === "failed"
                    ? (u.error ?? "Could not be uploaded")
                    : u.status === "uploading"
                      ? `${formatBytes((u.size * (u.progress ?? 0)) / 100)} of ${formatBytes(u.size)}`
                      : u.status === "waiting"
                        ? "Waiting"
                        : formatBytes(u.size)}
                </span>
              </span>
              {u.status === "failed" && onRetry && (
                <button type="button" aria-label={`Try ${u.name} again`} onClick={() => onRetry(u.id)} className={small}>
                  <TbRefresh />
                </button>
              )}
              {u.status !== "done" && onCancel && (
                <button type="button" aria-label={`${u.status === "failed" ? "Remove" : "Cancel"} ${u.name}`} onClick={() => onCancel(u.id)} className={small}>
                  <TbX />
                </button>
              )}
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

"use client";
import { TbX } from "react-icons/tb";
import { leave } from "@/lib/kolam/motion";
import { cn } from "@/lib/utils";
import { formatBytes } from "@/lib/kolam/utils";

export function Attachment({
  name,
  size,
  preview,
  progress,
  error,
  onRemove,
  className,
}: {
  name: string;
  size?: number;
  preview?: string;
  progress?: number;
  error?: string;
  onRemove?: () => void;
  className?: string;
}) {
  const ext = name.includes(".") ? name.split(".").pop()!.toUpperCase().slice(0, 4) : "FILE";
  const busy = progress !== undefined && progress < 100;
  return (
    <div
      className={cn(
        "relative flex w-full animate-rise items-center gap-3 overflow-hidden rounded-lg bg-card shadow-raised p-2 pe-3",
        error && "animate-shake shadow-[0_0_0_1px_var(--destructive)]",
        className,
      )}
    >
      {preview ? (
        <img src={preview} alt="" className="size-10 rounded object-cover" />
      ) : (
        <span className="grid size-10 shrink-0 place-items-center rounded-sm bg-secondary text-[11px] font-semibold text-secondary-foreground">
          {ext}
        </span>
      )}
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-medium">{name}</p>
        <p className={cn("text-[13px] text-muted-foreground", error && "text-destructive")}>
          {error ?? (busy ? `Uploading, ${Math.round(progress)}%` : size !== undefined ? formatBytes(size) : ext)}
        </p>
      </div>
      {onRemove && (
        <button
          type="button"
          aria-label={`Remove ${name}`}
          onClick={(e) => leave(e.currentTarget.parentElement, onRemove, true)}
          className="rounded p-1.5 text-muted-foreground hover:bg-muted"
        >
          <TbX size={14} />
        </button>
      )}
      {busy && (
        <span
          className="absolute start-0 bottom-0 h-0.5 w-full bg-ring transition-[translate] duration-240 ease-glide"
          style={{ translate: `${progress - 100}% 0` }}
        />
      )}
    </div>
  );
}

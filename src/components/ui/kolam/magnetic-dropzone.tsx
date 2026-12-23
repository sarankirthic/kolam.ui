"use client";
import { type DragEvent, type ReactNode, useRef, useState } from "react";
import { TbUpload } from "react-icons/tb";
import { Attachment } from "@/components/ui/kolam/attachment";
import { cn } from "@/lib/utils";
import { useReducedMotion } from "@/lib/kolam/utils";

/** The target leans toward a dragged file, and pulls harder the closer it gets. */
export function MagneticDropzone({
  onFiles,
  accept,
  multiple = true,
  hint,
  className,
}: {
  onFiles?: (files: File[]) => void;
  accept?: string;
  multiple?: boolean;
  hint?: ReactNode;
  className?: string;
}) {
  const [files, setFiles] = useState<File[]>([]);
  const [pull, setPull] = useState<{ x: number; y: number } | null>(null);
  const box = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const reduced = useReducedMotion();
  const take = (list: FileList | null) => {
    let found = [...(list ?? [])];
    if (accept) {
      const rules = accept.split(",").map((s) => s.trim().toLowerCase());
      found = found.filter((f) =>
        rules.some((r) =>
          r.startsWith(".")
            ? f.name.toLowerCase().endsWith(r)
            : r.endsWith("/*")
              ? f.type.startsWith(r.slice(0, -1))
              : f.type === r,
        ),
      );
    }
    if (!multiple) found = found.slice(0, 1);
    if (!found.length) return;
    setFiles(multiple ? [...files, ...found] : found);
    onFiles?.(found);
  };
  const over = (e: DragEvent) => {
    e.preventDefault();
    const r = box.current!.getBoundingClientRect();
    setPull({ x: ((e.clientX - r.left) / r.width - 0.5) * 2, y: ((e.clientY - r.top) / r.height - 0.5) * 2 });
  };
  return (
    <div className={cn("grid w-full gap-2", className)}>
      <div
        ref={box}
        onDragOver={over}
        onDragLeave={(e) => {
          if (!box.current!.contains(e.relatedTarget as Node)) setPull(null);
        }}
        onDrop={(e) => {
          e.preventDefault();
          setPull(null);
          take(e.dataTransfer.files);
        }}
        className={cn(
          "grid place-items-center rounded-lg border border-dashed p-9 text-center transition-[background-color,border-color,scale] duration-220 ease-spring",
          pull ? " border-primary bg-secondary/60" : "border-input bg-field",
        )}
      >
        <div
          className="grid justify-items-center gap-2 transition-transform duration-240 ease-spring"
          style={
            pull && !reduced
              ? {
                  transform: `translate(${pull.x * 14}px, ${pull.y * 9}px) scale(${1.05 - Math.min(0.1, Math.hypot(pull.x, pull.y) * 0.03)})`,
                }
              : undefined
          }
        >
          <span
            className={cn(
              "grid size-12 place-items-center rounded-full bg-primary text-primary-foreground",
              !pull && "",
            )}
          >
            <TbUpload size={18} />
          </span>
          <span className="text-sm">
            {pull ? (
              <b className="font-medium">Drop to add</b>
            ) : (
              <>
                Drop files here or{" "}
                <button
                  type="button"
                  onClick={() => input.current!.click()}
                  className="font-medium text-primary underline underline-offset-4"
                >
                  choose files
                </button>
              </>
            )}
          </span>
          {hint && <span className="text-[13px] text-muted-foreground">{hint}</span>}
        </div>
        <input
          ref={input}
          type="file"
          hidden
          accept={accept}
          multiple={multiple}
          onChange={(e) => {
            take(e.target.files);
            e.target.value = "";
          }}
        />
      </div>
      {files.map((f, i) => (
        <Attachment
          key={`${f.name}${f.lastModified}${i}`}
          name={f.name}
          size={f.size}
          onRemove={() => setFiles((old) => old.filter((x) => x !== f))}
        />
      ))}
    </div>
  );
}

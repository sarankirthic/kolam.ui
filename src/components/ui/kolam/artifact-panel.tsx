"use client";
import { type ReactNode, useEffect, useRef, useState } from "react";
import { TbCheck, TbChevronLeft, TbChevronRight, TbCopy, TbX } from "react-icons/tb";
import { Button } from "@/components/ui/kolam/button";
import { CodeLines } from "@/components/ui/kolam/code-block";
import { ToggleGroup } from "@/components/ui/kolam/toggle-group";
import { Swap } from "@/lib/kolam/motion";
import { cn } from "@/lib/utils";
import { useCopy } from "@/lib/kolam/utils";

export type ArtifactVersion = {
  id: string;
  /** What it looks like. Put untrusted HTML in a sandboxed iframe. */
  preview: ReactNode;
  /** The source, for the code view and the copy button. */
  code?: string;
  /** What changed, such as "Made the header smaller". */
  note?: string;
};

/** Something an assistant made, beside the chat. Look at it, read its code, or step back through versions. */
export function ArtifactPanel({
  title,
  kind,
  versions,
  busy,
  onRestore,
  onClose,
  className,
}: {
  title: string;
  /** Such as "Web page" or "Document". */
  kind?: string;
  /** Oldest first. A new one is shown as soon as it is added. */
  versions: ArtifactVersion[];
  /** Set while the next version is being written. */
  busy?: boolean;
  /** Adds a button on older versions. */
  onRestore?: (id: string) => void;
  onClose?: () => void;
  className?: string;
}) {
  const [at, setAt] = useState(versions.length - 1);
  const [view, setView] = useState("preview");
  const [copied, copy] = useCopy();
  const count = useRef(versions.length);
  useEffect(() => {
    if (versions.length !== count.current) setAt(versions.length - 1);
    count.current = versions.length;
  }, [versions.length]);
  const index = Math.min(at, versions.length - 1);
  const shown = versions[index];
  const latest = index === versions.length - 1;
  if (!shown) return null;
  const code = view === "code" && shown.code !== undefined;
  return (
    <section
      aria-label={title}
      className={cn("flex h-120 w-full flex-col overflow-hidden rounded-xl bg-card shadow-raised", className)}
    >
      <header className="flex flex-wrap items-center gap-2 border-b border-border py-2 ps-4 pe-2">
        <div className="me-auto min-w-0">
          <h3 className="truncate text-sm font-semibold">{title}</h3>
          <p className="text-xs text-muted-foreground">
            {busy ? <span className="text-shimmer">Writing the next version</span> : kind}
          </p>
        </div>
        {shown.code !== undefined && (
          <>
            <ToggleGroup
              label="View"
              value={[view]}
              onValueChange={(v) => v[0] && setView(v[0])}
              options={[
                { value: "preview", label: "Preview" },
                { value: "code", label: "Code" },
              ]}
            />
            <Button
              data-sound="copy"
              variant="ghost"
              size="icon-sm"
              aria-label={copied ? "Copied" : "Copy code"}
              onClick={() => copy(shown.code!)}
            >
              <Swap id={copied}>{copied ? <TbCheck className="text-success" /> : <TbCopy />}</Swap>
            </Button>
          </>
        )}
        {onClose && (
          <Button variant="ghost" size="icon-sm" aria-label="Close" onClick={onClose}>
            <TbX />
          </Button>
        )}
      </header>
      <div key={`${shown.id}${code}`} className="min-h-0 flex-1 animate-fade overflow-auto">
        {code ? <CodeLines code={shown.code!} label={`Code of ${title}`} className="h-full" /> : shown.preview}
      </div>
      {versions.length > 1 && (
        <footer className="flex min-h-12 items-center gap-1 border-t border-border bg-muted/40 px-2 text-[13px]">
          <Button
            variant="ghost"
            size="icon-sm"
            aria-label="Older version"
            disabled={!index}
            onClick={() => setAt(index - 1)}
          >
            <TbChevronLeft className="rtl:rotate-180" />
          </Button>
          <span aria-live="polite" className="tabular-nums">
            Version {index + 1} of {versions.length}
          </span>
          <Button
            variant="ghost"
            size="icon-sm"
            aria-label="Newer version"
            disabled={latest}
            onClick={() => setAt(index + 1)}
          >
            <TbChevronRight className="rtl:rotate-180" />
          </Button>
          <span className="min-w-0 flex-1 truncate ps-1 text-muted-foreground">{shown.note}</span>
          {!latest && onRestore && (
            <Button variant="outline" size="sm" onClick={() => onRestore(shown.id)}>
              Restore
            </Button>
          )}
        </footer>
      )}
    </section>
  );
}

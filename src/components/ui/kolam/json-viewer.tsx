"use client";
import { useState } from "react";
import { TbCheck, TbChevronRight, TbCopy } from "react-icons/tb";
import { cn } from "@/lib/utils";
import { useCopy } from "@/lib/kolam/utils";

const pathTo = (path: string, key: string, list: boolean) =>
  list ? `${path}[${key}]` : /^[A-Za-z_$][\w$]*$/.test(key) ? `${path}.${key}` : `${path}[${JSON.stringify(key)}]`;

function JsonNode({ name, value, path, depth, open }: { name?: string; value: unknown; path: string; depth: number; open: number }) {
  const nested = typeof value === "object" && value !== null;
  const list = Array.isArray(value);
  const [isOpen, setOpen] = useState(depth < open);
  const [copied, copy] = useCopy();
  const kids = nested ? Object.entries(value) : [];
  const [before, after] = list ? ["[", "]"] : ["{", "}"];
  const label = name !== undefined && (
    <>
      <span className="text-foreground">{name}</span>
      <span className="text-muted-foreground">: </span>
    </>
  );
  return (
    <li>
      <div className="group/json flex min-h-6 items-start gap-1 rounded-xs pe-1 hover:bg-muted">
        {kids.length ? (
          <button type="button" aria-expanded={isOpen} onClick={() => setOpen(!isOpen)} className="flex min-w-0 items-start gap-1 rounded-xs text-start">
            <TbChevronRight aria-hidden className={cn("mt-1 size-4 shrink-0 text-muted-foreground transition-[rotate] duration-200 ease-spring", isOpen && "rotate-90")} />
            <span>
              {label}
              <span className="text-muted-foreground">{isOpen ? before : `${before} ${kids.length} ${list ? "item" : "key"}${kids.length === 1 ? "" : "s"} ${after}`}</span>
            </span>
          </button>
        ) : (
          <span className="min-w-0 ps-5 break-words">
            {label}
            {nested ? (
              <span className="text-muted-foreground">{before + after}</span>
            ) : (
              <span className={typeof value === "string" ? "text-code-string" : "text-code-keyword"}>{JSON.stringify(value) ?? "undefined"}</span>
            )}
          </span>
        )}
        <button
          type="button"
          data-sound="copy"
          aria-label={copied ? "Copied" : `Copy the path ${path}`}
          title={path}
          onClick={() => void copy(path)}
          className="ms-auto grid size-6 shrink-0 place-items-center rounded-xs text-muted-foreground opacity-0 transition-opacity group-hover/json:opacity-100 hover:text-foreground focus-visible:opacity-100"
        >
          {copied ? <TbCheck className="text-success" /> : <TbCopy />}
        </button>
      </div>
      {isOpen && kids.length > 0 && (
        <>
          <ul className="ms-2 animate-fade border-s border-border ps-2">
            {kids.map(([key, v]) => (
              <JsonNode key={key} name={key} value={v} path={pathTo(path, key, list)} depth={depth + 1} open={open} />
            ))}
          </ul>
          <span aria-hidden className="ps-5 text-muted-foreground">
            {after}
          </span>
        </>
      )}
    </li>
  );
}

/** JSON you can fold. Each row copies the path to its value. */
export function JsonViewer({
  data,
  open = 2,
  label = "JSON",
  className,
}: {
  /** Anything JSON can hold. */
  data: unknown;
  /** How many levels start open. */
  open?: number;
  label?: string;
  className?: string;
}) {
  return (
    <div role="group" aria-label={label} className={cn("w-full overflow-auto rounded-lg bg-card p-3 font-mono text-[13px] leading-6 shadow-raised", className)}>
      <ul>
        <JsonNode value={data} path="$" depth={0} open={open} />
      </ul>
    </div>
  );
}

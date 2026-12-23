"use client";
import { type CSSProperties, type ReactNode, useMemo } from "react";
import { TbCheck, TbCopy } from "react-icons/tb";
import { Button } from "@/components/ui/kolam/button";
import { Swap } from "@/lib/kolam/motion";
import { cn } from "@/lib/utils";
import { useCopy } from "@/lib/kolam/utils";

const CODE_RULES =
  /(\/\/.*|#(?![0-9a-fA-F]{3,8}\b).*|\/\*[\s\S]*?\*\/)|("(?:\\.|[^"\\\n])*"|'(?:\\.|[^'\\\n])*'|`(?:\\.|[^`\\])*`)|\b(import|from|export|default|const|let|var|function|return|if|else|for|while|in|of|new|class|extends|async|await|try|catch|throw|type|interface|def|with|as|lambda|None|True|False|true|false|null|undefined|self|yield|match|case)\b|\b(\d[\d_.]*)\b|([A-Za-z_]\w*)(?=\()/g;
/** The highlighted lines on their own. Highlighting guesses by pattern and does not parse. */
export function CodeLines({
  code,
  lines = true,
  highlight = [],
  label = "Code",
  className,
  style,
}: {
  code: string;
  lines?: boolean;
  highlight?: number[];
  label?: string;
  className?: string;
  style?: CSSProperties;
}) {
  const rows = useMemo(() => {
    const out: ReactNode[][] = [[]];
    const push = (text: string, cls?: string) =>
      text.split("\n").forEach((t, i) => {
        if (i) out.push([]);
        if (t)
          out[out.length - 1].push(
            cls ? (
              <span key={out[out.length - 1].length} className={cls}>
                {t}
              </span>
            ) : (
              t
            ),
          );
      });
    const classes = [
      "text-muted-foreground italic",
      "text-code-string",
      "text-code-keyword",
      "text-warning",
      "text-(--chart-7)",
    ];
    let last = 0;
    for (const m of code.matchAll(CODE_RULES)) {
      push(code.slice(last, m.index));
      push(m[0], classes[m.slice(1).findIndex((g) => g !== undefined)]);
      last = m.index + m[0].length;
    }
    push(code.slice(last));
    return out;
  }, [code]);
  return (
    <pre
      tabIndex={0}
      aria-label={label}
      className={cn("overflow-auto py-3 font-mono text-[13px] leading-5.5 -outline-offset-2!", className)}
      style={style}
    >
      <code className="grid min-w-max">
        {rows.map((r, i) => (
          <span key={i} className={cn("px-4", highlight.includes(i + 1) && "bg-highlight/18")}>
            {lines && (
              <span aria-hidden className="me-4 inline-block w-6 text-end text-muted-foreground/70 select-none">
                {i + 1}
              </span>
            )}
            {r.length ? r : " "}
          </span>
        ))}
      </code>
    </pre>
  );
}

/** Light highlighting for JS, TS, Python and similar, with a title and a copy button. */
export function CodeBlock({
  code,
  title,
  lines,
  highlight,
  maxHeight = 420,
  className,
}: {
  code: string;
  title?: string;
  lines?: boolean;
  highlight?: number[];
  maxHeight?: number;
  className?: string;
}) {
  const [copied, copy] = useCopy();
  return (
    <div className={cn("w-full overflow-hidden rounded-lg bg-card shadow-raised", className)}>
      <div className="flex h-10 items-center justify-between border-b border-border ps-4 pe-1.5 text-[13px] text-muted-foreground">
        <span>{title}</span>
        <Button data-sound="copy" variant="ghost" size="sm" className="h-7 px-2" onClick={() => copy(code)}>
          <Swap id={copied} className="gap-1.5">
            {copied ? <TbCheck className="text-success" /> : <TbCopy />}
            {copied ? "Copied" : "Copy"}
          </Swap>
        </Button>
      </div>
      <CodeLines code={code} lines={lines} highlight={highlight} label={title} style={{ maxHeight }} />
    </div>
  );
}

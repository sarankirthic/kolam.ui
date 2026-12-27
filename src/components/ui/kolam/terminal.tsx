"use client";
import { useEffect, useRef } from "react";
import { TbCheck, TbCopy } from "react-icons/tb";
import { Button } from "@/components/ui/kolam/button";
import { Swap } from "@/lib/kolam/motion";
import { cn } from "@/lib/utils";
import { useCopy } from "@/lib/kolam/utils";

export type TerminalLine = { text: string; kind?: "command" | "output" | "error" | "success" | "dim" };
const paint = {
  command: "font-medium text-[#f4f4f4]",
  output: "text-[#c9c9c9]",
  error: "text-[#ff9b93]",
  success: "text-[#7fdca4]",
  dim: "text-[#8f8f8f]",
};
/** Drops the color codes that command-line tools add to their output. */
const plain = (s: string) => s.replace(/\u001b\[[0-9;?]*[A-Za-z]/g, "");

/** Shows commands and their output as they arrive. For display only: it runs nothing. */
export function Terminal({
  lines,
  title = "Terminal",
  running,
  prompt = "$",
  height = 280,
  className,
}: {
  /** Add to the end as output streams in. */
  lines: TerminalLine[];
  title?: string;
  /** Shows a blinking cursor while more is on the way. */
  running?: boolean;
  prompt?: string;
  height?: number;
  className?: string;
}) {
  const box = useRef<HTMLDivElement>(null);
  const stuck = useRef(true);
  const [copied, copy] = useCopy();
  // Follow new output, unless the reader has scrolled up.
  useEffect(() => {
    const el = box.current!;
    if (stuck.current) el.scrollTop = el.scrollHeight;
  }, [lines, running]);
  return (
    <section
      aria-label={title}
      className={cn("w-full overflow-hidden rounded-lg bg-[#161616] text-[#c9c9c9] shadow-raised", className)}
    >
      <header className="flex h-10 items-center justify-between border-b border-white/10 ps-4 pe-1.5 text-[13px] text-[#a3a3a3]">
        {title}
        <Button
          data-sound="copy"
          variant="ghost"
          size="sm"
          className="h-7 px-2 text-[#c9c9c9] hover:bg-white/10"
          onClick={() => copy(lines.map((l) => (l.kind === "command" ? `${prompt} ` : "") + plain(l.text)).join("\n"))}
        >
          <Swap id={copied} className="gap-1.5">
            {copied ? <TbCheck className="text-[#7fdca4]" /> : <TbCopy />}
            {copied ? "Copied" : "Copy"}
          </Swap>
        </Button>
      </header>
      <div
        ref={box}
        role="log"
        tabIndex={0}
        aria-label={`${title} output`}
        aria-busy={running}
        onScroll={(e) => {
          const el = e.currentTarget;
          stuck.current = el.scrollHeight - el.scrollTop - el.clientHeight < 24;
        }}
        className="overflow-auto px-4 py-3 font-mono text-[13px] leading-5.5 -outline-offset-2! [scrollbar-color:#555_transparent]"
        style={{ height }}
      >
        {lines.map((l, i) => (
          <div key={i} className={cn("break-words whitespace-pre-wrap", paint[l.kind ?? "output"], l.kind === "command" && i > 0 && "mt-2")}>
            {l.kind === "command" && <span className="text-[#7fdca4] select-none">{prompt} </span>}
            {plain(l.text) || " "}
          </div>
        ))}
        {running && <span aria-hidden className="inline-block h-4 w-2 animate-caret bg-[#c9c9c9] align-middle" />}
      </div>
    </section>
  );
}

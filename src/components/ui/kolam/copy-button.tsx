"use client";
import { type ReactNode } from "react";
import { TbCheck, TbCopy } from "react-icons/tb";
import { Swap } from "@/lib/kolam/motion";
import { cn } from "@/lib/utils";
import { useCopy } from "@/lib/kolam/utils";

/** Copies text and says so. Show the text beside it, or give it a label, or leave only the icon. */
export function CopyButton({
  text,
  show,
  children,
  label = "Copy",
  className,
}: {
  /** What lands on the clipboard. */
  text: string;
  /** Shows the text in a field with the button at its end. */
  show?: boolean;
  /** A visible label for the button. */
  children?: ReactNode;
  /** Read out by screen readers when there is no visible label. */
  label?: string;
  className?: string;
}) {
  const [copied, copy] = useCopy();
  const button = (
    <button
      type="button"
      data-sound="copy"
      aria-label={children ? undefined : copied ? "Copied" : label}
      onClick={() => void copy(text)}
      className={cn(
        "inline-flex h-8 shrink-0 items-center justify-center gap-1.5 rounded-sm text-[13px] font-medium transition-[background-color,scale] duration-200 ease-spring hover:bg-accent active:scale-95",
        children ? "bg-secondary px-3" : "w-8 text-base text-muted-foreground hover:text-foreground",
        !show && className,
      )}
    >
      <Swap id={copied}>{copied ? <TbCheck className="text-success" /> : <TbCopy />}</Swap>
      {children && (
        // Both words share one place, so the button keeps its width.
        <span className="grid *:col-start-1 *:row-start-1 *:transition-opacity">
          <span className={cn(copied && "opacity-0")}>{children}</span>
          <span aria-hidden={!copied} className={cn("text-center", !copied && "opacity-0")}>
            Copied
          </span>
        </span>
      )}
    </button>
  );
  const heard = (
    <span role="status" className="sr-only">
      {copied ? "Copied" : ""}
    </span>
  );
  if (!show)
    return (
      <>
        {button}
        {heard}
      </>
    );
  return (
    <span className={cn("flex h-10 w-full items-center gap-2 rounded-md border border-border bg-field ps-3 pe-1", className)}>
      <span title={text} className="min-w-0 flex-1 truncate font-mono text-[13px]">
        {text}
      </span>
      {button}
      {heard}
    </span>
  );
}

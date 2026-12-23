"use client";
import { type CSSProperties, type ReactNode, useRef, useState } from "react";
import { Button } from "@/components/ui/kolam/button";
import { Spinner } from "@/components/ui/kolam/spinner";
import { StreamingText } from "@/components/ui/kolam/streaming-text";
import { Textarea } from "@/components/ui/kolam/textarea";
import { Toolbar } from "@/components/ui/kolam/toolbar";
import { Roll } from "@/lib/kolam/motion";
import { cn } from "@/lib/utils";
import { useControlled } from "@/lib/kolam/utils";

export type EditorAction = { id: string; label: string; icon?: ReactNode };
/** Select text to get rewrite actions. `onTransform` calls your model; nothing changes until the result is accepted. */
export function AIEditor({
  value,
  defaultValue = "",
  onValueChange,
  actions,
  onTransform,
  label = "Document",
  className,
}: {
  value?: string;
  defaultValue?: string;
  onValueChange?: (v: string) => void;
  actions: EditorAction[];
  onTransform: (text: string, action: string) => Promise<string>;
  label?: string;
  className?: string;
}) {
  const [text, set] = useControlled(value, defaultValue, onValueChange);
  const [range, setRange] = useState<[number, number] | null>(null);
  const [state, setState] = useState<{ busy?: string; result?: string; error?: boolean }>({});
  const area = useRef<HTMLTextAreaElement>(null);
  const run = useRef(0);
  const locked = !!state.busy || state.result !== undefined;
  const picked = range ? text.slice(...range) : "";
  const ask = async (id: string) => {
    const mine = ++run.current;
    setState({ busy: id });
    try {
      const result = await onTransform(picked, id);
      if (mine === run.current) setState({ result });
    } catch {
      if (mine === run.current) setState({ error: true });
    }
  };
  const finish = (accept: boolean) => {
    run.current++;
    if (accept && range) set(text.slice(0, range[0]) + state.result + text.slice(range[1]));
    setState({});
    setRange(null);
    window.setTimeout(() => area.current?.focus());
  };
  return (
    <div
      className={cn(
        "w-full overflow-hidden rounded-lg bg-card shadow-raised transition-[box-shadow] duration-200 focus-within:shadow-[0_0_0_1.5px_var(--ring),0_0_0_6px_color-mix(in_srgb,var(--ring)_18%,transparent)]",
        className,
      )}
    >
      <div className="flex min-h-12 flex-wrap items-center gap-1 border-b border-border px-2 py-1.5">
        {picked.trim() ? (
          <Toolbar label="Rewrite selection" className="animate-rise bg-transparent p-0 shadow-none">
            {actions.map((a) => (
              <Button
                key={a.id}
                variant="ghost"
                size="sm"
                disabled={locked}
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => ask(a.id)}
              >
                {state.busy === a.id ? <Spinner size={14} /> : a.icon}
                {a.label}
              </Button>
            ))}
          </Toolbar>
        ) : (
          <span className="animate-fade px-2 text-[13px] text-muted-foreground">Select some text to rewrite it</span>
        )}
        <span className="ms-auto px-2 text-[13px] text-muted-foreground tabular-nums">
          <Roll>{text.trim() ? text.trim().split(/\s+/).length : 0}</Roll> words
        </span>
      </div>
      <Textarea
        ref={area}
        aria-label={label}
        minRows={6}
        maxRows={18}
        value={text}
        readOnly={locked}
        onChange={(e) => set(e.target.value)}
        onSelect={(e) => {
          if (!locked) {
            const el = e.currentTarget;
            setRange(el.selectionStart !== el.selectionEnd ? [el.selectionStart, el.selectionEnd] : null);
          }
        }}
        className={cn(
          "rounded-none border-0 bg-transparent px-4 py-3 text-[15px] transition-colors duration-200 leading-7 shadow-none! outline-none",
          state.busy && "text-muted-foreground",
        )}
      />
      {state.busy && (
        <div aria-hidden className="shimmer h-0.5" style={{ "--shimmer": "var(--ring)" } as CSSProperties} />
      )}
      {state.error && (
        <p role="alert" className="animate-shake border-t border-border px-4 py-3 text-sm text-destructive">
          The rewrite did not come back. Your text is unchanged; try again.
        </p>
      )}
      {state.result !== undefined && (
        <div className="stagger grid gap-2 border-t border-border bg-muted/40 p-4 text-sm">
          <p className="text-muted-foreground line-through">{picked}</p>
          <p className="font-medium">
            <StreamingText text={state.result} speed={140} />
          </p>
          <div className="flex gap-2">
            <Button size="sm" autoFocus onClick={() => finish(true)}>
              Replace
            </Button>
            <Button size="sm" variant="ghost" onClick={() => finish(false)}>
              Discard
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}

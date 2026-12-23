"use client";
import { useRef, useState } from "react";
import { TbArrowUp, TbPaperclip, TbSquare } from "react-icons/tb";
import { Attachment } from "@/components/ui/kolam/attachment";
import { Button } from "@/components/ui/kolam/button";
import { type Option, Select } from "@/components/ui/kolam/select";
import { Textarea } from "@/components/ui/kolam/textarea";
import { Swap } from "@/lib/kolam/motion";
import { cn } from "@/lib/utils";

/** Enter sends, Shift+Enter adds a line. While a reply is running the button stops it. */
export function ChatInput({
  onSend,
  onStop,
  busy,
  placeholder = "Ask anything",
  models,
  className,
}: {
  onSend: (text: string, files: File[], model?: string) => void;
  onStop?: () => void;
  busy?: boolean;
  placeholder?: string;
  models?: Option[];
  className?: string;
}) {
  const [text, setText] = useState("");
  const [files, setFiles] = useState<File[]>([]);
  const [model, setModel] = useState(models?.[0]?.value);
  const picker = useRef<HTMLInputElement>(null);
  const ready = !!(text.trim() || files.length) && !busy;
  const send = () => {
    if (!ready) return;
    onSend(text.trim(), files, model);
    setText("");
    setFiles([]);
  };
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        send();
      }}
      className={cn(
        "w-full rounded-xl bg-card shadow-raised transition-[box-shadow] duration-200 focus-within:shadow-[0_0_0_1.5px_var(--ring),0_0_0_6px_color-mix(in_srgb,var(--ring)_18%,transparent)]",
        className,
      )}
    >
      {files.length > 0 && (
        <div className="grid gap-2 p-2 sm:grid-cols-2">
          {files.map((f, i) => (
            <Attachment
              key={f.name + i}
              name={f.name}
              size={f.size}
              onRemove={() => setFiles((old) => old.filter((x) => x !== f))}
            />
          ))}
        </div>
      )}
      <Textarea
        aria-label="Message"
        minRows={1}
        maxRows={8}
        value={text}
        placeholder={placeholder}
        onChange={(e) => setText(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
            e.preventDefault();
            send();
          }
        }}
        onPaste={(e) => {
          const f = [...e.clipboardData.files];
          if (f.length) {
            e.preventDefault();
            setFiles([...files, ...f]);
          }
        }}
        className="border-0 bg-transparent px-4 pt-3 shadow-none! outline-none"
      />
      <div className="flex items-center gap-1 p-2">
        <input
          ref={picker}
          type="file"
          multiple
          hidden
          onChange={(e) => {
            setFiles([...files, ...(e.target.files ?? [])]);
            e.target.value = "";
          }}
        />
        <Button variant="ghost" size="icon-sm" aria-label="Attach files" onClick={() => picker.current!.click()}>
          <TbPaperclip />
        </Button>
        {models && (
          <Select
            label="Model"
            options={models}
            value={model}
            onValueChange={setModel}
            className="h-8 w-auto border-0 bg-transparent px-2 text-[13px] hover:bg-muted"
          />
        )}
        <Button
          key="go"
          type={busy ? "button" : "submit"}
          size="icon-sm"
          aria-label={busy ? "Stop" : "Send"}
          disabled={!busy && !ready}
          onClick={busy ? onStop : undefined}
          className={cn(
            "ms-auto rounded-full transition-[scale,opacity] duration-220 ease-spring",
            ready && "scale-108",
          )}
        >
          <Swap id={!!busy}>{busy ? <TbSquare size={12} fill="currentColor" /> : <TbArrowUp />}</Swap>
        </Button>
      </div>
    </form>
  );
}

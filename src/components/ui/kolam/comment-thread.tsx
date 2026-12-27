"use client";
import { useState } from "react";
import { TbArrowBackUp, TbCheck, TbMoodPlus } from "react-icons/tb";
import { Avatar } from "@/components/ui/kolam/avatar";
import { Button } from "@/components/ui/kolam/button";
import { Popover } from "@/components/ui/kolam/popover";
import { Textarea } from "@/components/ui/kolam/textarea";
import { Roll } from "@/lib/kolam/motion";
import { cn } from "@/lib/utils";

export type ThreadComment = {
  id: string;
  author: string;
  avatar?: string;
  /** Shown as written, such as "2 hours ago". */
  time: string;
  text: string;
  /** How many people used each emoji, and whether you did. */
  reactions?: { emoji: string; count: number; mine?: boolean }[];
};
const quick = ["👍", "❤️", "🎉", "👀", "😄"];

/** A discussion with replies and reactions that can be marked as resolved. You keep the data. */
export function CommentThread({
  comments,
  resolved = false,
  onReply,
  onReact,
  onResolvedChange,
  className,
}: {
  /** The first one opens the thread. The rest are replies, oldest first. */
  comments: ThreadComment[];
  resolved?: boolean;
  onReply?: (text: string) => void;
  /** Runs for adding and for taking back. */
  onReact?: (id: string, emoji: string) => void;
  onResolvedChange?: (resolved: boolean) => void;
  className?: string;
}) {
  const [draft, setDraft] = useState("");
  const send = () => {
    if (!draft.trim()) return;
    onReply?.(draft.trim());
    setDraft("");
  };
  return (
    <section aria-label="Comments" className={cn("w-full rounded-xl bg-card text-sm shadow-raised", className)}>
      <ol className={cn("grid gap-5 p-5 transition-opacity duration-200", resolved && "opacity-55")}>
        {comments.map((c, i) => (
          <li key={c.id} className={cn("flex animate-rise gap-3", i > 0 && "ms-5")}>
            <Avatar name={c.author} src={c.avatar} size={i ? 26 : 32} />
            <div className="min-w-0 flex-1">
              <p className="flex flex-wrap items-baseline gap-x-2">
                <span className="font-medium">{c.author}</span>
                <span className="text-xs text-muted-foreground">{c.time}</span>
              </p>
              <p className="mt-0.5 break-words whitespace-pre-wrap">{c.text}</p>
              <div className="mt-1.5 flex flex-wrap items-center gap-1">
                {c.reactions?.map((r) => (
                  <button
                    key={r.emoji}
                    type="button"
                    aria-pressed={!!r.mine}
                    aria-label={`${r.emoji}, ${r.count}`}
                    onClick={() => onReact?.(c.id, r.emoji)}
                    className={cn(
                      "flex h-6.5 animate-pop items-center gap-1.5 rounded-full px-2 text-xs transition-[background-color,box-shadow,scale] duration-200 ease-spring active:scale-95",
                      r.mine ? "bg-secondary shadow-[inset_0_0_0_1px_var(--ring)]" : "bg-field hover:bg-accent",
                    )}
                  >
                    {r.emoji}
                    <Roll>{r.count}</Roll>
                  </button>
                ))}
                {onReact && (
                  <Popover
                    label="Add a reaction"
                    placement="top-start"
                    className="flex gap-0.5 p-1"
                    trigger={
                      <button
                        type="button"
                        aria-label={`React to ${c.author}`}
                        className="grid size-6.5 place-items-center rounded-full text-base text-muted-foreground transition-colors duration-200 hover:bg-accent hover:text-foreground"
                      >
                        <TbMoodPlus />
                      </button>
                    }
                  >
                    {(close) =>
                      quick.map((e) => (
                        <button
                          key={e}
                          type="button"
                          aria-label={`React with ${e}`}
                          onClick={() => {
                            onReact(c.id, e);
                            close();
                          }}
                          className="grid size-8 place-items-center rounded-sm text-base transition-[background-color,scale] duration-200 ease-spring hover:scale-110 hover:bg-accent"
                        >
                          {e}
                        </button>
                      ))
                    }
                  </Popover>
                )}
              </div>
            </div>
          </li>
        ))}
      </ol>
      <footer className="flex items-end gap-2 border-t border-border p-3">
        {!resolved && onReply && (
          <>
            <Textarea
              aria-label="Reply"
              placeholder="Reply"
              minRows={1}
              maxRows={6}
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) {
                  e.preventDefault();
                  send();
                }
              }}
            />
            {draft.trim() && (
              <Button className="animate-pop" onClick={send}>
                Send
              </Button>
            )}
          </>
        )}
        {resolved && (
          <span role="status" className="flex flex-1 items-center gap-1.5 self-center ps-2 text-success">
            <TbCheck aria-hidden />
            Resolved
          </span>
        )}
        {onResolvedChange && (
          <Button variant="secondary" onClick={() => onResolvedChange(!resolved)}>
            {resolved ? <TbArrowBackUp /> : <TbCheck />}
            {resolved ? "Reopen" : "Resolve"}
          </Button>
        )}
      </footer>
    </section>
  );
}

"use client";
import { useState } from "react";
import { TbDots, TbPencil, TbPin, TbSearch, TbTrash } from "react-icons/tb";
import { DropdownMenu } from "@/components/ui/kolam/dropdown-menu";
import { Input } from "@/components/ui/kolam/input";
import { Glide, useFlip } from "@/lib/kolam/motion";
import { cn } from "@/lib/utils";

export type ChatEntry = { id: string; title: string; updated: string; pinned?: boolean };
export function ChatHistory({
  chats,
  active,
  onOpen,
  onChange,
  className,
}: {
  chats: ChatEntry[];
  active?: string;
  onOpen?: (id: string) => void;
  onChange?: (c: ChatEntry[]) => void;
  className?: string;
}) {
  const [items, setItems] = useState(chats);
  const [query, setQuery] = useState("");
  const [renaming, setRenaming] = useState<string | null>(null);
  const list = useFlip<HTMLElement>();
  const [current, setCurrent] = useState(active);
  const update = (n: ChatEntry[]) => {
    setItems(n);
    onChange?.(n);
  };
  const patch = (id: string, p: Partial<ChatEntry>) => update(items.map((c) => (c.id === id ? { ...c, ...p } : c)));
  const bucket = (c: ChatEntry) => {
    if (c.pinned) return "Pinned";
    const midnight = new Date();
    midnight.setHours(0, 0, 0, 0);
    const days = Math.ceil((midnight.getTime() - new Date(c.updated).getTime()) / 864e5);
    return days <= 0 ? "Today" : days === 1 ? "Yesterday" : days <= 7 ? "Last 7 days" : "Older";
  };
  const found = items
    .filter((c) => c.title.toLowerCase().includes(query.toLowerCase()))
    .sort((a, b) => b.updated.localeCompare(a.updated));
  return (
    <nav
      ref={list}
      aria-label="Chat history"
      className={cn(
        "relative isolate grid w-72 max-w-full content-start gap-3 rounded-lg bg-card shadow-raised p-2",
        className,
      )}
    >
      <Glide to="[data-current]" className="rounded-md bg-accent" />
      <Input
        type="search"
        aria-label="Search chats"
        placeholder="Search chats"
        start={<TbSearch />}
        value={query}
        onChange={(e) => setQuery(e.target.value)}
      />
      {["Pinned", "Today", "Yesterday", "Last 7 days", "Older"].map((g) => {
        const mine = found.filter((c) => bucket(c) === g);
        return (
          mine.length > 0 && (
            <section key={g}>
              <h4 className="px-2 pb-1 text-xs font-medium text-muted-foreground">{g}</h4>
              <ul>
                {mine.map((c) => (
                  <li
                    key={c.id}
                    data-flip={c.id}
                    data-current={current === c.id || undefined}
                    className="group flex h-8.5 items-center rounded-md pe-1 transition-colors not-data-current:hover:bg-muted"
                  >
                    {renaming === c.id ? (
                      <input
                        autoFocus
                        aria-label="Chat name"
                        defaultValue={c.title}
                        className="mx-2 min-w-0 flex-1 rounded bg-card px-1 text-sm"
                        onBlur={(e) => {
                          patch(c.id, { title: e.target.value.trim() || c.title });
                          setRenaming(null);
                        }}
                        onKeyDown={(e) => {
                          if (e.key === "Enter") e.currentTarget.blur();
                          if (e.key === "Escape") {
                            e.currentTarget.value = c.title;
                            e.currentTarget.blur();
                          }
                        }}
                      />
                    ) : (
                      <button
                        type="button"
                        aria-current={current === c.id ? "page" : undefined}
                        onClick={() => {
                          setCurrent(c.id);
                          onOpen?.(c.id);
                        }}
                        className="h-full min-w-0 flex-1 truncate rounded-md px-2 text-start text-sm"
                      >
                        {c.title}
                      </button>
                    )}
                    <DropdownMenu
                      trigger={
                        <button
                          type="button"
                          aria-label={`Options for ${c.title}`}
                          className="rounded p-1 text-muted-foreground opacity-0 group-hover:opacity-100 focus-visible:opacity-100 aria-expanded:opacity-100 pointer-coarse:opacity-100"
                        >
                          <TbDots />
                        </button>
                      }
                      items={[
                        {
                          label: c.pinned ? "Unpin" : "Pin",
                          icon: <TbPin />,
                          onSelect: () => patch(c.id, { pinned: !c.pinned }),
                        },
                        {
                          label: "Rename",
                          icon: <TbPencil />,
                          onSelect: () => window.setTimeout(() => setRenaming(c.id), 30),
                        },
                        { type: "separator" },
                        {
                          label: "Delete",
                          icon: <TbTrash />,
                          destructive: true,
                          onSelect: () => update(items.filter((x) => x.id !== c.id)),
                        },
                      ]}
                    />
                  </li>
                ))}
              </ul>
            </section>
          )
        );
      })}
      {!found.length && (
        <p className="py-6 text-center text-sm text-muted-foreground">
          {query ? `No chats about "${query}"` : "Your chats will appear here"}
        </p>
      )}
    </nav>
  );
}

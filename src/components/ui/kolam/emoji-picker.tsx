"use client";
import { useState } from "react";
import { TbSearch } from "react-icons/tb";
import { Input } from "@/components/ui/kolam/input";
import { play } from "@/lib/kolam/motion";
import { cn } from "@/lib/utils";

const EMOJI: [string, string][] = [
  [
    "Faces",
    "😀 grin|😂 joy laugh|🙂 smile|😊 blush happy|😍 love eyes|😎 cool|🤔 think|😅 sweat|😭 cry sob|😡 angry|😴 sleep|🤯 mind blown|🥳 party|😇 angel|🙄 eye roll|😱 scream",
  ],
  [
    "Hands",
    "👍 thumbs up yes|👎 thumbs down no|👏 clap|🙌 raise hands|🙏 thanks namaste pray|👋 wave hello|🤝 handshake deal|💪 strong|✌️ peace|👌 ok|🤞 luck fingers crossed|👉 point right",
  ],
  [
    "Food",
    "🍛 curry rice|☕ coffee tea|🥥 coconut|🍌 banana|🥭 mango|🌶️ chilli spicy|🍜 noodles|🍕 pizza|🍰 cake|🍎 apple|🥗 salad|🍫 chocolate",
  ],
  [
    "Places",
    "🏠 home house|🏢 office|🛕 temple|🏖️ beach|⛰️ mountain|🚆 train|✈️ flight plane|🚗 car|🛺 auto rickshaw|🚲 bicycle|⛵ boat|🗺️ map",
  ],
  [
    "Things",
    "💡 idea|🔥 fire|✅ done check|❌ cross no|⚠️ warning|🎉 celebrate|📌 pin|📎 clip|🔒 lock|💻 laptop|📈 chart up|🗓️ calendar|❤️ heart love|⭐ star|🚀 rocket launch|🐛 bug",
  ],
];
export function EmojiPicker({ onPick, className }: { onPick: (emoji: string) => void; className?: string }) {
  const [query, setQuery] = useState("");
  const [recent, setRecent] = useState<string[]>([]);
  const [hint, setHint] = useState("");
  const q = query.trim().toLowerCase();
  const groups = EMOJI.map(
    ([g, list]) =>
      [
        g,
        list
          .split("|")
          .map((s) => [s.slice(0, s.indexOf(" ")), s.slice(s.indexOf(" ") + 1)])
          .filter(([, n]) => n.includes(q)),
      ] as const,
  ).filter(([, l]) => l.length);
  const cell = (e: string, n: string) => (
    <button
      key={e}
      type="button"
      aria-label={n}
      onFocus={() => setHint(n)}
      onPointerEnter={() => setHint(n)}
      onClick={(ev) => {
        play(ev.currentTarget, [{ scale: 1 }, { scale: 1.3 }, { scale: 1 }], { duration: 220, easing: "ease-out" });
        setRecent([e, ...recent.filter((x) => x !== e)].slice(0, 8));
        onPick(e);
      }}
      className="grid size-9 place-items-center rounded-md text-xl transition-[scale,rotate] duration-200 ease-spring hover:z-1 hover:scale-114 active:scale-97"
    >
      {e}
    </button>
  );
  return (
    <div className={cn("w-80 rounded-lg bg-card shadow-raised", className)}>
      <div className="p-2">
        <Input
          type="search"
          aria-label="Search emoji"
          placeholder="Search emoji"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          start={<TbSearch />}
        />
      </div>
      <div className="h-60 overflow-y-auto px-2">
        {!q && recent.length > 0 && (
          <section>
            <h4 className="px-1 py-1 text-xs font-medium text-muted-foreground">Recent</h4>
            <div className="grid grid-cols-8">{recent.map((e) => cell(e, "recent"))}</div>
          </section>
        )}
        {groups.map(([g, l]) => (
          <section key={g}>
            <h4 className="sticky top-0 bg-card px-1 py-1 text-xs font-medium text-muted-foreground">{g}</h4>
            <div className="grid grid-cols-8">{l.map(([e, n]) => cell(e, n))}</div>
          </section>
        ))}
        {!groups.length && <p className="py-10 text-center text-sm text-muted-foreground">No emoji for "{query}"</p>}
      </div>
      <p className="h-8 border-t border-border px-3 text-[13px] leading-8 text-muted-foreground">
        <span key={hint} className="inline-block animate-rise">
          {hint || "Pick an emoji"}
        </span>
      </p>
    </div>
  );
}

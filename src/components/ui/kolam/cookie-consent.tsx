"use client";
import { type ReactNode, useEffect, useState } from "react";
import { Button } from "@/components/ui/kolam/button";
import { Switch } from "@/components/ui/kolam/switch";
import { cn } from "@/lib/utils";

export type CookieChoice = { id: string; label: string; note: string; required?: boolean };

/** Asks before using cookies. Saying no takes one press, the same as saying yes, and nothing is on beforehand. */
export function CookieConsent({
  choices,
  onSave,
  storageKey,
  title = "Cookies on this site",
  children,
  className,
}: {
  choices: CookieChoice[];
  /** The ids that were allowed, including the required ones. */
  onSave: (allowed: string[]) => void;
  /** Remembers the answer in this browser and stays hidden next time. */
  storageKey?: string;
  title?: string;
  /** What the cookies are for, with a link to your policy. */
  children: ReactNode;
  className?: string;
}) {
  const [shown, setShown] = useState(!storageKey);
  const [details, setDetails] = useState(false);
  const [on, setOn] = useState<string[]>([]);
  // Read after the first render, because a server has no storage to look in.
  useEffect(() => {
    if (!storageKey) return;
    try {
      setShown(localStorage.getItem(storageKey) === null);
    } catch {
      setShown(true);
    }
  }, [storageKey]);
  if (!shown) return null;
  const save = (ids: string[]) => {
    const allowed = choices.filter((c) => c.required || ids.includes(c.id)).map((c) => c.id);
    try {
      if (storageKey) localStorage.setItem(storageKey, JSON.stringify(allowed));
    } catch {
      // Storage can be turned off. The answer still counts for this visit.
    }
    setShown(false);
    onSave(allowed);
  };
  return (
    <section aria-label={title} className={cn("w-full max-w-md animate-rise rounded-xl bg-popover p-5 text-sm shadow-popup", className)}>
      <h2 className="text-base font-semibold">{title}</h2>
      <div className="mt-1 text-muted-foreground [&_a]:text-foreground [&_a]:underline [&_a]:underline-offset-4">{children}</div>
      {details && (
        <ul className="grid animate-rise gap-4 pt-5">
          {choices.map((c) => (
            <li key={c.id}>
              <Switch
                className="w-full"
                label={
                  <>
                    {c.label}
                    <span className="block text-[13px] font-normal text-muted-foreground">{c.note}</span>
                  </>
                }
                disabled={c.required}
                checked={c.required || on.includes(c.id)}
                onCheckedChange={(v) => setOn(v ? [...on, c.id] : on.filter((id) => id !== c.id))}
              />
            </li>
          ))}
        </ul>
      )}
      <div className="mt-5 flex flex-wrap gap-2">
        <Button variant="secondary" className="flex-1" onClick={() => save([])}>
          Only required
        </Button>
        <Button variant="secondary" className="flex-1" onClick={() => save(choices.map((c) => c.id))}>
          Allow all
        </Button>
        {details ? (
          <Button className="w-full" onClick={() => save(on)}>
            Save my choices
          </Button>
        ) : (
          <Button variant="ghost" className="w-full" aria-expanded={false} onClick={() => setDetails(true)}>
            Choose for myself
          </Button>
        )}
      </div>
    </section>
  );
}

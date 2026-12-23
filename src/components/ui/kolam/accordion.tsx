"use client";
import { type ReactNode, useState } from "react";
import { Collapsible } from "@/components/ui/kolam/collapsible";
import { cn } from "@/lib/utils";

export function Accordion({
  items,
  multiple,
  defaultOpen = [],
  className,
}: {
  items: { id: string; title: ReactNode; content: ReactNode }[];
  multiple?: boolean;
  defaultOpen?: string[];
  className?: string;
}) {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <div className={cn("stagger w-full divide-y divide-border border-y border-border", className)}>
      {items.map((it) => (
        <Collapsible
          key={it.id}
          trigger={it.title}
          triggerClassName="py-4"
          open={open.includes(it.id)}
          onOpenChange={(v) => setOpen(v ? (multiple ? [...open, it.id] : [it.id]) : open.filter((x) => x !== it.id))}
        >
          <div className="pb-4 text-sm leading-6 text-muted-foreground">{it.content}</div>
        </Collapsible>
      ))}
    </div>
  );
}

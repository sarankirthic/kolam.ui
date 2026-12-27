"use client";
import { type ReactNode, type Ref, useImperativeHandle, useLayoutEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";

export type VirtualListHandle = { scrollTo: (index: number) => void };

/** A list of any length that only draws the rows in view. Every row has the same height. */
export function VirtualList<T>({
  ref,
  items,
  rowHeight,
  children,
  itemKey,
  label,
  extra = 6,
  onEnd,
  className,
}: {
  ref?: Ref<VirtualListHandle>;
  items: T[];
  /** In px. */
  rowHeight: number;
  /** Draws one row. */
  children: (item: T, index: number) => ReactNode;
  itemKey?: (item: T, index: number) => string | number;
  label: string;
  /** Rows drawn beyond each edge, so a fast scroll never shows a gap. */
  extra?: number;
  /** Called when the last row comes near, to load more. */
  onEnd?: () => void;
  className?: string;
}) {
  const box = useRef<HTMLDivElement>(null);
  const [view, setView] = useState({ top: 0, height: 0 });
  const asked = useRef(-1);
  const read = () => {
    const b = box.current!;
    setView((v) => (v.top === b.scrollTop && v.height === b.clientHeight ? v : { top: b.scrollTop, height: b.clientHeight }));
  };
  useLayoutEffect(() => {
    const o = new ResizeObserver(read);
    o.observe(box.current!);
    read();
    return () => o.disconnect();
  }, []);
  useImperativeHandle(ref, () => ({ scrollTo: (index) => box.current?.scrollTo({ top: index * rowHeight }) }), [rowHeight]);
  const first = Math.max(0, Math.floor(view.top / rowHeight) - extra);
  const last = Math.min(items.length, Math.ceil((view.top + view.height) / rowHeight) + extra);
  useLayoutEffect(() => {
    // Asks once for each length, not on every scroll.
    if (!onEnd || !view.height || last < items.length || asked.current === items.length) return;
    asked.current = items.length;
    onEnd();
  }, [last, items.length, view.height, onEnd]);
  return (
    <div ref={box} onScroll={read} tabIndex={0} role="group" aria-label={label} className={cn("h-80 w-full overflow-y-auto overscroll-contain", className)}>
      <div role="list" className="relative" style={{ height: items.length * rowHeight }}>
        {items.slice(first, last).map((item, i) => {
          const index = first + i;
          return (
            <div
              key={itemKey ? itemKey(item, index) : index}
              role="listitem"
              aria-posinset={index + 1}
              aria-setsize={items.length}
              className="absolute inset-x-0"
              style={{ top: index * rowHeight, height: rowHeight }}
            >
              {children(item, index)}
            </div>
          );
        })}
      </div>
    </div>
  );
}

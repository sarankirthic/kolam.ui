"use client";
import { type ReactNode, useRef, useState } from "react";
import { type MenuItem, MenuRoot } from "@/components/ui/kolam/dropdown-menu";

/** Right-click, long-press, or press Shift+F10 inside the area. */
export function ContextMenu({
  items,
  children,
  className,
}: {
  items: MenuItem[];
  children: ReactNode;
  className?: string;
}) {
  const [point, setPoint] = useState<{ x: number; y: number } | null>(null);
  const press = useRef<number | undefined>(undefined);
  return (
    <>
      <div
        className={className}
        tabIndex={0}
        onContextMenu={(e) => {
          e.preventDefault();
          const r = e.currentTarget.getBoundingClientRect();
          setPoint(e.clientX || e.clientY ? { x: e.clientX, y: e.clientY } : { x: r.left + 16, y: r.top + 16 });
        }}
        onTouchStart={(e) => {
          const t = e.touches[0];
          press.current = window.setTimeout(() => setPoint({ x: t.clientX, y: t.clientY }), 500);
        }}
        onTouchMove={() => window.clearTimeout(press.current)}
        onTouchEnd={() => window.clearTimeout(press.current)}
      >
        {children}
      </div>
      <MenuRoot
        items={items}
        point={point}
        open={!!point}
        onOpenChange={(v) => {
          if (!v) setPoint(null);
        }}
      />
    </>
  );
}

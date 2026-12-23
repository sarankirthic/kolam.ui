"use client";
import { type ReactNode, useState } from "react";
import { TbLayoutSidebar } from "react-icons/tb";
import { Button } from "@/components/ui/kolam/button";
import { Collapsible } from "@/components/ui/kolam/collapsible";
import { Glide } from "@/lib/kolam/motion";
import { cn } from "@/lib/utils";

export type SidebarItem = {
  id: string;
  label: string;
  icon: ReactNode;
  badge?: ReactNode;
  items?: { id: string; label: string }[];
};
export function Sidebar({
  sections,
  active,
  onNavigate,
  header,
  footer,
  defaultCollapsed = false,
  className,
}: {
  sections: { title?: string; items: SidebarItem[] }[];
  active?: string;
  onNavigate?: (id: string) => void;
  header?: (collapsed: boolean) => ReactNode;
  footer?: (collapsed: boolean) => ReactNode;
  defaultCollapsed?: boolean;
  className?: string;
}) {
  const [collapsed, setCollapsed] = useState(defaultCollapsed);
  const link = (id: string, label: ReactNode, icon?: ReactNode, badge?: ReactNode, title?: string) => (
    <button
      type="button"
      onClick={() => onNavigate?.(id)}
      aria-current={active === id ? "page" : undefined}
      aria-label={collapsed ? title : undefined}
      title={collapsed ? title : undefined}
      className={cn(
        "flex h-8.5 w-full items-center gap-2.5 rounded-md px-2.5 text-start text-sm transition-[color,scale] duration-200 ease-spring active:scale-97",
        active === id ? "font-medium text-foreground" : "text-muted-foreground hover:text-foreground",
      )}
    >
      {icon && <span className="shrink-0 text-base">{icon}</span>}
      {!collapsed && (
        <>
          <span className="min-w-0 flex-1 animate-fade truncate">{label}</span>
          {badge && (
            <span className="animate-pop rounded-full bg-primary px-1.5 text-xs text-primary-foreground tabular-nums">
              {badge}
            </span>
          )}
        </>
      )}
    </button>
  );
  return (
    <aside
      className={cn(
        "flex h-full shrink-0 flex-col border-e border-border bg-card transition-[width] duration-240 ease-spring",
        collapsed ? "w-14" : "w-60",
        className,
      )}
    >
      <div className="flex h-13 items-center justify-between gap-2 px-2">
        {!collapsed && <div className="min-w-0 px-1">{header?.(collapsed)}</div>}
        <Button
          variant="ghost"
          size="icon-sm"
          aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
          aria-expanded={!collapsed}
          onClick={() => setCollapsed(!collapsed)}
          className={collapsed ? "mx-auto" : ""}
        >
          <TbLayoutSidebar />
        </Button>
      </div>
      <nav aria-label="Main" className="relative isolate min-h-0 flex-1 overflow-x-hidden overflow-y-auto px-2 pb-2">
        <Glide to='[aria-current="page"]' className="rounded-md bg-accent" />
        {sections.map((s, i) => (
          <div key={i} className="mt-3 first:mt-0">
            {s.title && !collapsed && (
              <p className="px-2.5 pb-1 text-xs font-medium text-muted-foreground">{s.title}</p>
            )}
            <ul className="grid gap-0.5">
              {s.items.map((it) => (
                <li key={it.id}>
                  {it.items && !collapsed ? (
                    <Collapsible
                      defaultOpen={it.items.some((c) => c.id === active)}
                      triggerClassName="h-8.5 rounded-md px-2.5 font-normal text-muted-foreground hover:text-foreground"
                      trigger={
                        <span className="flex items-center gap-2.5">
                          <span className="text-base">{it.icon}</span>
                          {it.label}
                        </span>
                      }
                    >
                      <ul className="ms-4.5 grid gap-0.5 border-s border-border ps-2">
                        {it.items.map((c) => (
                          <li key={c.id}>{link(c.id, c.label)}</li>
                        ))}
                      </ul>
                    </Collapsible>
                  ) : (
                    link(it.id, it.label, it.icon, it.badge, it.label)
                  )}
                </li>
              ))}
            </ul>
          </div>
        ))}
      </nav>
      {footer && <div className="border-t border-border p-2">{footer(collapsed)}</div>}
    </aside>
  );
}
